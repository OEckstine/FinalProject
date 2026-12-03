from datetime import datetime, timedelta

SEED = 1103

N_RESIDENTS = 8000
N_INFLUENCERS = 40
AVG_FOLLOWS = 22

GRID_W, GRID_H = 100, 80

BOROUGHS = {
    "Manhattan":     ((40, 10, 52, 50), 0.19, ["Harlem", "Upper West Side", "Midtown", "East Village", "Lower East Side"]),
    "Brooklyn":      ((44, 52, 72, 78), 0.31, ["Crown Heights", "Bushwick", "Park Slope", "Flatbush", "Bed-Stuy", "Sunset Park"]),
    "Queens":        ((56, 14, 98, 50), 0.27, ["Astoria", "Jackson Heights", "Flushing", "Jamaica", "Ridgewood"]),
    "The Bronx":     ((54, 0, 86, 12), 0.17, ["Mott Haven", "Fordham", "Riverdale", "Parkchester"]),
    "Staten Island": ((4, 56, 30, 78), 0.06, ["St. George", "Tottenville", "New Dorp"]),
}

T0 = datetime(2041, 10, 6, 23, 40)         
SIM_HOURS = 9 * 24                           
def at(h: float) -> datetime:
    return T0 + timedelta(hours=h)

H_INFLUENCERS = (7 + 20 / 60, 10 + 20 / 60)  
H_PRESS = 18 + 50 / 60                      
H_DENIAL = 35 + 20 / 60                     
H_LABEL = 56                                
H_SUSPEND = SIM_HOURS - 1                   

N_FAKE_ACCOUNTS = 12
N_TARGETS = 300                             
N_INFLUENCERS_DMED = 26
N_INFLUENCERS_POSTING = 9
N_INFLUENCERS_PAID = 3
FAKE_SIM_BATCH = "PB-7731"



