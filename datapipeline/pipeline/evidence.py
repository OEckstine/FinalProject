from datetime import datetime as dt
import numpy as np
import pandas as pd
from . import config as C

VIDEO = "marsh_bar_2019.mp4"
WELLER_ADDRESS = "418 Bergen St, Apt 3R, Brooklyn NY 11217"

def events() -> pd.DataFrame:
    """The ground-truth timeline. Drives chapter vii."""
    rows = [
        (dt(2041, 8, 1), "Collects source material: a 2019 panel talk (face), a 2040 podcast (voice), campaign B-roll", "Weller", 0),
        (dt(2041, 10, 2, 22, 10), "Rents GPU time through Harrow Labs and generates the video", "Weller", 0),
        (dt(2041, 10, 3, 9, 14), "Runs the file through an old phone to add 2019-style compression", "Weller", 0),
        (dt(2041, 10, 6, 21, 15), "Creates 12 accounts on one batch of prepaid SIMs", "Weller", 0),
        (dt(2041, 10, 6, 23, 40), "First post by @bk_receipts. 11 accounts repost within 3 minutes", "Weller", 1),
        (dt(2041, 10, 7, 2, 12), "Uploader edits the file's recorded date to 14 Mar 2019", "@bk_receipts", 0),
        (dt(2041, 10, 7, 7, 0), "DMs 26 influencers. 9 post reaction videos", "Weller", 1),
        (dt(2041, 10, 7, 18, 30), "NYC Wire publishes \"Video appears to show Marsh...\" citing social media", "Press", 1),
        (dt(2041, 10, 8, 11, 0), "Marsh: \"That isn't me. I have never been to that bar.\"", "Marsh", 1),
        (dt(2041, 10, 9, 9, 0), "Platform labels the video \"unverified.\" Shares go up", "Platform", 1),
        (dt(2041, 10, 11, 12, 0), "Two major donors pull out", "Donors", 1),
        (dt(2041, 10, 15, 16, 0), "Party withdraws its endorsement. Marsh suspends his campaign", "Party, Marsh", 1),
    ]
    return pd.DataFrame(rows, columns=["time", "event", "actor", "public_at_the_time"])


def media_uploads() -> pd.DataFrame:
    """Two versions of the same upload record. valid_from/valid_to let you see it 'as of' any moment."""
    return pd.DataFrame([
        dict(upload_id="up_88104", file=VIDEO, account_id="a_fake_00", version=1,
             recorded_at=dt(2041, 10, 3, 9, 14), uploaded_at=C.T0,
             valid_from=C.T0, valid_to=dt(2041, 10, 7, 2, 12), edited_by=None),
        dict(upload_id="up_88104", file=VIDEO, account_id="a_fake_00", version=2,
             recorded_at=dt(2019, 3, 14, 20, 15), uploaded_at=C.T0,
             valid_from=dt(2041, 10, 7, 2, 12), valid_to=None, edited_by="a_fake_00"),
    ])


def file_metadata() -> pd.DataFrame:
    return pd.DataFrame([dict(
        file=VIDEO, duration_s=74, device_model="Lumen 3 (2017 handset)",
        encoder="MobiCodec 9.2", encoder_released=dt(2038, 6, 1),
        created_on_device=dt(2041, 10, 3, 9, 14),
        background_loop_period_s=6.0,
        note="Background faces repeat every 6 seconds")])


def business_licenses() -> pd.DataFrame:
    return pd.DataFrame([
        dict(license_id="BL-30218", name="The Low Tide", address="611 Atlantic Ave, Brooklyn",
             type="Bar", opened=dt(2021, 6, 12), note="Interior matches the video"),
        dict(license_id="BL-11872", name="Bergen Tap", address="590 Atlantic Ave, Brooklyn",
             type="Bar", opened=dt(2014, 3, 2), note=None),
        dict(license_id="BL-20934", name="Night Owl", address="702 Atlantic Ave, Brooklyn",
             type="Bar", opened=dt(2017, 9, 20), note=None),
    ])


def public_events() -> pd.DataFrame:
    return pd.DataFrame([dict(
        event_id="ev_2019_0314", title="Housing Justice in Practice (panel)", venue="Brooklyn Law School",
        start=dt(2019, 3, 14, 19, 0), end=dt(2019, 3, 14, 21, 0),
        speakers="Theo Marsh; two others", archived_video="bls_panel_20190314.mp4",
        sign_in_sheet="Marsh signed in at 18:52", jacket="charcoal wool, notched lapel")])


def frame_matches() -> pd.DataFrame:
    return pd.DataFrame([
        dict(video=VIDEO, video_time_s=12, source="bls_panel_20190314.mp4", source_time_s=1840,
             match_score=0.97, note="Same jacket and collar"),
        dict(video=VIDEO, video_time_s=41, source="bls_panel_20190314.mp4", source_time_s=2211,
             match_score=0.95, note="Light falls on his face from upper left, as on the stage. The bar's lights are behind him"),
        dict(video=VIDEO, video_time_s=58, source="bls_panel_20190314.mp4", source_time_s=2630,
             match_score=0.93, note="Same head angle, mirrored"),
    ])


def voice_analysis() -> pd.DataFrame:
    rows = [dict(recording=VIDEO, verified=0, match_to_verified_voice=0.58)]
    real = [("council_hearing_2038.wav", 0.97), ("tenant_rally_2040.wav", 0.96),
            ("rent_is_due_ep112.wav", 0.98), ("debate_2041_09.wav", 0.95)]
    rows += [dict(recording=r, verified=1, match_to_verified_voice=s) for r, s in real]
    return pd.DataFrame(rows)


def audio_sources() -> pd.DataFrame:
    src = "Rent Is Due podcast, episode 112 (2040)"
    return pd.DataFrame([
        dict(video=VIDEO, video_time_s=9, phrase="you know how this works", source=src, source_time_s=1312, waveform_match=0.99),
        dict(video=VIDEO, video_time_s=33, phrase="nobody in that office", source=src, source_time_s=2045, waveform_match=0.98),
        dict(video=VIDEO, video_time_s=66, phrase="that's just how it is", source=src, source_time_s=2410, waveform_match=0.99),
    ])


def messages(cast) -> pd.DataFrame:
    text = ("Hi, I'm a source close to the Marsh story. There's a video going around that people "
            "need to see before the vote. Happy to share background. Would love your take.")
    rows = []
    for k, a in enumerate(cast["dmed"]):
        t = dt(2041, 10, 7, 7, 0) + pd.Timedelta(minutes=int(k * 180 / len(cast["dmed"])))
        rows.append(dict(message_id=f"dm_{k:03d}", sender="@quiet_source_nyc", recipient_account=a,
                         time=t, text=text))
    return pd.DataFrame(rows)


def payments(cast) -> pd.DataFrame:
    rows = [dict(payment_id=f"pay_{k:03d}", payer="Harrow Labs LLC", payee_account=a,
                 amount_usd=amt, memo="content consulting", time=dt(2041, 10, 9 + k, 15, 0))
            for k, (a, amt) in enumerate(zip(cast["paid"], [4500, 3200, 2800]))]
    rows.append(dict(payment_id="pay_900", payer="Brandt for NYC (vendor card ••2209)", payee_account="Harrow Labs LLC",
                     amount_usd=1840, memo="compute services", time=dt(2041, 10, 3, 2, 31)))
    return pd.DataFrame(rows)


def campaign_finance(rng) -> pd.DataFrame:
    """Brandt for NYC public filing. Harrow Labs and Weller's payroll entry share an address."""
    rows = [
        dict(filer="Brandt for NYC", payee="Harrow Labs LLC", purpose="digital services", amount_usd=1840,
             date=dt(2041, 10, 3), payee_address=WELLER_ADDRESS),
        dict(filer="Brandt for NYC", payee="Harrow Labs LLC", purpose="digital services", amount_usd=12000,
             date=dt(2041, 10, 10), payee_address=WELLER_ADDRESS),
        dict(filer="Brandt for NYC", payee="Grant Weller", purpose="payroll: deputy digital director", amount_usd=6250,
             date=dt(2041, 10, 1), payee_address=WELLER_ADDRESS),
    ]
    vendors = ["Five Boro Print Co.", "Metro Canvassing", "Ridge Media", "Atlas Polling", "Union Hall Rentals"]
    for k in range(25):
        rows.append(dict(filer="Brandt for NYC", payee=vendors[k % len(vendors)], purpose="campaign services",
                         amount_usd=int(rng.integers(800, 20000)), date=dt(2041, 8, 1) + pd.Timedelta(days=int(rng.integers(0, 70))),
                         payee_address=f"{int(rng.integers(10, 900))} {['Court St', 'Broadway', '5th Ave', 'Flatbush Ave'][k % 4]}, NY"))
    return pd.DataFrame(rows).sort_values("date").reset_index(drop=True)


def business_registry() -> pd.DataFrame:
    return pd.DataFrame([
        dict(entity="Harrow Labs LLC", registered=dt(2041, 7, 22), registered_address=WELLER_ADDRESS,
             registered_agent="NY Registered Agents Inc.", status="active"),
        dict(entity="Ridge Media LLC", registered=dt(2033, 2, 11), registered_address="200 Court St, Brooklyn",
             registered_agent="self", status="active"),
    ])


def compute_rentals(rng) -> pd.DataFrame:
    rows = [dict(rental_id="gpu_44871", customer="Harrow Labs LLC", start=dt(2041, 10, 2, 22, 10),
                 end=dt(2041, 10, 3, 2, 30), gpu_hours=17.3, job_type="video synthesis")]
    for k in range(15):
        s = dt(2041, 9, 20) + pd.Timedelta(hours=int(rng.integers(0, 600)))
        rows.append(dict(rental_id=f"gpu_{44000 + k}", customer=f"customer_{int(rng.integers(100, 999))}",
                         start=s, end=s + pd.Timedelta(hours=int(rng.integers(1, 9))),
                         gpu_hours=round(float(rng.uniform(1, 40)), 1),
                         job_type=["model training", "rendering", "batch inference"][k % 3]))
    return pd.DataFrame(rows).sort_values("start").reset_index(drop=True)


def telecom_records(accounts, rng) -> pd.DataFrame:
    """SIM activations for a sample of accounts, including all 12 fakes on batch PB-7731."""
    rows = []
    fakes = accounts[accounts.is_fake == 1]
    for k, a in enumerate(fakes.itertuples()):
        rows.append(dict(number=f"+1 347 555 {7700 + k:04d}", sim_batch=C.FAKE_SIM_BATCH, prepaid=1,
                         activated=dt(2041, 10, 6, 20, 50) + pd.Timedelta(minutes=k * 2),
                         linked_account=a.account_id))
    sample = accounts[accounts.is_fake == 0].sample(200, random_state=int(rng.integers(1e6)))
    for a in sample.itertuples():
        rows.append(dict(number=f"+1 {rng.choice(['212', '718', '917', '646'])} 555 {int(rng.integers(1000, 9999)):04d}",
                         sim_batch=a.sim_batch, prepaid=int(rng.random() < 0.15),
                         activated=a.created_at - pd.Timedelta(days=int(rng.integers(0, 300))),
                         linked_account=a.account_id))
    return pd.DataFrame(rows)


def story_posts(posts) -> pd.DataFrame:
    """Posts the story features by name. Text written by hand; the rest stay blank for the LLM pass."""
    p = posts.copy()
    p.loc[p.post_id == "p_000000", "text"] = "He thought nobody was recording. #Marsh"
    extra = pd.DataFrame([
        dict(post_id="p_marsh_denial", account_id="a_marsh", time=dt(2041, 10, 8, 11, 0), type="statement",
             reply_to=None, text="That isn't me. I have never been to that bar."),
        dict(post_id="p_reply_fake", account_id="a_fake_03", time=dt(2041, 10, 8, 11, 7), type="reply",
             reply_to="p_marsh_denial", text="Everyone's like that. You just got caught."),
    ])
    return pd.concat([p, extra], ignore_index=True)


def build(accounts, posts, cast, rng):
    return {
        "events": events(), "media_uploads": media_uploads(), "file_metadata": file_metadata(),
        "business_licenses": business_licenses(), "public_events": public_events(),
        "frame_matches": frame_matches(), "voice_analysis": voice_analysis(), "audio_sources": audio_sources(),
        "messages": messages(cast), "payments": payments(cast), "campaign_finance": campaign_finance(rng),
        "business_registry": business_registry(), "compute_rentals": compute_rentals(rng),
        "telecom_records": telecom_records(accounts, rng), "posts": story_posts(posts),
    }
