# Where does your state's money go?

**Live site: https://ripekite.github.io/state-budget-explorer/** · [हिंदी में देखें](https://ripekite.github.io/state-budget-explorer/?lang=hi)

[![An illustrated town with signs showing how much of every ₹100 goes to each kind of spending](preview.png)](https://ripekite.github.io/state-budget-explorer/)

See where every ₹100 of an Indian state's budget came from and went in 2023-24.

- An illustrated town and 12 icon cards: tap one to see what is inside that kind of spending
- Money flow: state taxes, central money and borrowing on one side, spending on the other
- A report card for each state, with its rankings, what stands out and its budget twin (add `#kerala` to the address to link to a state)
- A receipt for your family's share
- Compare up to four states, rank all 31 governments, or play finance minister and find the state you govern like
- Clickable map of India, treemap, bubble chart and a sortable table
- English and Hindi: use the button at the top, or add `?lang=hi` to the address (for example `?lang=hi#bihar`)
- Picture cards: open any kind of spending and choose "Share this as a picture"

It's one web page. To run it yourself, open `index.html` in a browser. There is no server, API key or install step.

## Data

`rbi_tables.py` holds the detailed RBI tables. `build_data.py` holds the rest, checks everything, then writes `data.json` and updates `index.html`:

    python3 build_data.py

It stops if any state's rows don't add up to that state's sub-totals, or if any row doesn't add up to RBI's all-states total.

- Spending and income: RBI, *State Finances: A Study of Budgets of 2025-26*, Statements 13, 26, 31, 32 and 37, and Appendices I, II and IV (2023-24 Accounts)
- Debt: same report, Statement 20, end-March 2024
- Population: Technical Group on Population Projections, Table 14, 1 October 2023
- Literacy: PLFS 2023-24, age 7+
- Infant mortality: SRS 2024, via the RBI Handbook of Statistics on Indian States

## Languages

Hindi text sits beside the English: `data-hi` on fixed parts of the page, and `_('English', 'हिन्दी')` in the script. `preview.png` is the picture shown when the link is shared.

## Map

State outlines come from [DataMeet](https://github.com/datameet/maps) (`States/Admin2`, CC BY 4.0), which follows India's official maps. Some of those borders are disputed. `build_map.mjs` simplifies them and writes them into `index.html`; the steps are at the top of that file. Ladakh, Chandigarh, Lakshadweep, Andaman and Nicobar, and Dadra and Nagar Haveli and Daman and Diu are grey because RBI's report has no separate budget for them.

## Limits

- Education rupees are calculated from rounded percentages, so they can be off by about 1%.
- Education, health and water include their new buildings. Other categories are running costs and subsidies; their new construction is in "New building works and loans".
- "Borrowed" is spending minus income. Most of it is borrowing, but it can include savings and loans repaid to the state.
- Population is projected from the 2011 Census. Odisha's figure looks about 5% low against later projections.
- Small and hill states have higher per-person costs. The charts don't show that spending causes outcomes.

Built with Claude.
