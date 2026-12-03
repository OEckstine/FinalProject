import numpy as np
from pipeline import world, models

rng = np.random.default_rng(1103)
res = world.make_residents(rng)
ex = models.training_examples(res, rng)
model, log = models.train_resident(ex)

for round_num, loss in log:
    print(f"round {round_num}: loss {loss:.3f}")

    static = models.static_features(res.head(1))
quiet = models.resident_features(static, np.array([0.]), np.array([0.]), np.array([1.]))
loud  = models.resident_features(static, np.array([5.]), np.array([1.]), np.array([1.]))

print("no friends sharing:      ", models.predict(model, quiet))
print("5 friends + influencer:  ", models.predict(model, loud))

tmodel, scores, tlog = models.train_targeting(res)
print(tlog[-1])
print(res.assign(score=scores).sort_values("score", ascending=False)
      [["age", "press_trust", "online_hours", "score"]].head(10))

