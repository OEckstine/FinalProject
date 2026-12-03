import numpy as np
import pandas as pd
import torch
import torch.nn as nn

RESIDENT_FEATURES = ["age", "lean", "press_trust", "online", "supports_marsh",
                     "friends_shared", "influencer_seen", "hours_since_seen"]
TARGET_FEATURES = ["age", "lean", "press_trust", "online", "supports_marsh"]



def static_features(res: pd.DataFrame) -> np.ndarray:
    return np.stack([res.age / 100, res.political_lean, res.press_trust,
                     res.online_hours / 14, res.supports_marsh], axis=1).astype(np.float32)


def resident_features(static: np.ndarray, friends_shared: np.ndarray, influencer_seen: np.ndarray,
                      hours_since: np.ndarray) -> np.ndarray:
    ctx = np.stack([np.log1p(friends_shared) / 3, influencer_seen, np.clip(hours_since, 0, 72) / 48], axis=1)
    return np.concatenate([static, ctx.astype(np.float32)], axis=1)


def _sigmoid(z):
    return 1 / (1 + np.exp(-z))


def rule_labels(X: np.ndarray, rng: np.random.Generator) -> np.ndarray:
    age, lean, trust, online, sup, friends, infl, since = X.T
    believe_logit = (1.6 - 2.6 * trust + 1.0 * friends + 1.1 * infl + 0.8 * lean - 1.5 * sup
                     + rng.normal(0, 0.6, len(X)))
    p_believe = _sigmoid(believe_logit)
    share_logit = (-3.4 + 2.2 * p_believe + 2.4 * online + 1.1 * friends + 0.9 * infl
                   - 2.4 * since - 0.8 * age + rng.normal(0, 0.5, len(X)))
    p_share = _sigmoid(share_logit)
    believed = (rng.random(len(X)) < p_believe).astype(np.float32)
    shared = (rng.random(len(X)) < p_share * (0.4 + 0.6 * believed)).astype(np.float32)
    return np.stack([shared, believed], axis=1)


def training_examples(res: pd.DataFrame, rng: np.random.Generator, n: int = 20000) -> pd.DataFrame:
    static = static_features(res)
    pick = rng.integers(0, len(res), n)
    friends = rng.poisson(rng.uniform(0, 6, n)).astype(np.float32)
    infl = (rng.random(n) < 0.25).astype(np.float32)
    since = rng.uniform(0, 72, n).astype(np.float32)
    X = resident_features(static[pick], friends, infl, since)
    y = rule_labels(X, rng)
    df = pd.DataFrame(X, columns=RESIDENT_FEATURES)
    df.insert(0, "resident_id", res.resident_id.to_numpy()[pick])
    df["label_shared"], df["label_believed"] = y[:, 0], y[:, 1]
    return df



class ResidentModel(nn.Module):
    def __init__(self, n_in=len(RESIDENT_FEATURES)):
        super().__init__()
        self.net = nn.Sequential(nn.Linear(n_in, 32), nn.ReLU(), nn.Linear(32, 16), nn.ReLU(), nn.Linear(16, 2))

    def forward(self, x):
        return torch.sigmoid(self.net(x))         


class TargetingModel(nn.Module):
    def __init__(self, n_in=len(TARGET_FEATURES)):
        super().__init__()
        self.net = nn.Sequential(nn.Linear(n_in, 16), nn.ReLU(), nn.Linear(16, 1))

    def forward(self, x):
        return torch.sigmoid(self.net(x)).squeeze(-1)


def _train(model, X, y, epochs, lr=1e-2, log=None):
    X, y = torch.tensor(X), torch.tensor(y)
    opt = torch.optim.Adam(model.parameters(), lr=lr)
    loss_fn = nn.BCELoss()
    for e in range(epochs):
        loss = loss_fn(model(X), y)
        opt.zero_grad(); loss.backward(); opt.step()
        if log is not None and (e % 100 == 0 or e == epochs - 1):
            log.append((e, float(loss.detach())))
    return model


def train_resident(examples: pd.DataFrame, epochs=600):
    torch.manual_seed(0)
    X = examples[RESIDENT_FEATURES].to_numpy(np.float32)
    y = examples[["label_shared", "label_believed"]].to_numpy(np.float32)
    log = []
    model = _train(ResidentModel(), X, y, epochs, log=log)
    return model.eval(), log


def train_targeting(res: pd.DataFrame, epochs=500):
    """The villain's model learns from residents' past engagement with scandals."""
    torch.manual_seed(1)
    X = static_features(res)
    y = (res.past_scandal_shares.to_numpy() >= 2).astype(np.float32)
    log = []
    model = _train(TargetingModel(), X, y, epochs, log=log)
    with torch.no_grad():
        scores = model(torch.tensor(X)).numpy()
    return model.eval(), scores, log


def predict(model, X: np.ndarray) -> np.ndarray:
    with torch.no_grad():
        return model(torch.tensor(X, dtype=torch.float32)).numpy()


def export_weights(model: nn.Module, features: list[str]) -> dict:
    """Weights as plain lists so the browser can run the model on a visitor's answers."""
    layers = [m for m in model.net if isinstance(m, nn.Linear)]
    return {"features": features,
            "scaling": {"age": "/100", "lean": "-1..1", "press_trust": "0..1", "online": "/14", "supports_marsh": "0 or 1"},
            "layers": [{"W": l.weight.detach().numpy().round(5).tolist(),
                        "b": l.bias.detach().numpy().round(5).tolist()} for l in layers],
            "activation": "relu between layers, sigmoid at the end"}
