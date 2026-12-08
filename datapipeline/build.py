import sqlite3
import sys
from pathlib import Path
import numpy as np
import pandas as pd
import torch

from pipeline import config as C, world, models, simulate, evidence, checks, export

HERE = Path(__file__).parent
SITE_DATA = HERE.parent / "site" / "public" / "data"


def main():
    rng = np.random.default_rng(C.SEED)

    print("1. Building the world")
    residents, follows, accounts = world.build(rng)
    print(f"   {len(residents):,} residents, {len(follows):,} follows, {len(accounts):,} accounts")

    print("2. Training the networks")
    examples = models.training_examples(residents, rng)
    resident_model, res_log = models.train_resident(examples)
    targeting_model, scores, tgt_log = models.train_targeting(residents)
    print(f"   resident model loss {res_log[0][1]:.3f} -> {res_log[-1][1]:.3f}")
    print(f"   targeting model loss {tgt_log[0][1]:.3f} -> {tgt_log[-1][1]:.3f}")

    print("3. Simulating nine days")
    sim, cast = simulate.run(residents, follows, accounts, resident_model, scores, rng)
    last = sim["reach_by_hour"].iloc[-1]
    print(f"   reached {last.residents_reached:,} residents, {last.residents_shared:,} shared")

    print("4. Writing the evidence")
    ev = evidence.build(accounts, sim.pop("posts"), cast, rng)

    db = {"residents": residents, "follows": follows, "accounts": accounts,
          "training_examples": examples, **sim, **ev}

    print("5. Checking the story")
    ok = checks.report(checks.run(db))

    print("6. Saving city.db and the models")
    with sqlite3.connect(HERE / "city.db") as con:
        for name, df in db.items():
            df.to_sql(name, con, if_exists="replace", index=False)
    (HERE / "models").mkdir(exist_ok=True)
    torch.save(resident_model.state_dict(), HERE / "models" / "resident_model.pt")
    torch.save(targeting_model.state_dict(), HERE / "models" / "targeting_model.pt")

    print("7. Exporting JSON for the site")
    weights = models.export_weights(targeting_model, models.TARGET_FEATURES)
    logs = {"resident_model": res_log, "targeting_model": tgt_log}
    for name, size in export.run(db, weights, logs, SITE_DATA).items():
        print(f"   {name:<22} {size / 1024:,.0f} KB")

    if not ok:
        print("\nSome checks failed. Fix them before building the site.")
        sys.exit(1)
    print("\nDone.")


if __name__ == "__main__":
    main()
