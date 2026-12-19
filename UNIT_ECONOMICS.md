# Unit economics

**Every number marked (A) is my assumption.** Meterline is fictional, so there is no real data.

## What a customer is worth

This tool shrinks the bill before Meterline sells anything, so the contract must be sized on what is **left**.

| | |
|---|---|
| Customer's LLM bill today | $30,000 a month (A) |
| Left after the tool's advice | $15,000 at list price, half (A) |
| Meterline charges 20% less | $12,000 a month, **$144,000 a year** |
| Meterline buys at 30% off list | costs $10,500 a month (A) |
| Gross profit | $1,500 a month, **$18,000 a year** (12.5% margin) |
| Customer stays 24 months | **$36,000 lifetime gross profit** (A) |

The thin margin is the main risk. If Meterline could buy at only 25% off, profit per customer would halve.

## Cost to win a customer

My time is priced at $75 an hour (A). Each call takes 3 hours with preparation ($225), and setting up a customer takes 20 hours ($1,500). Calls needed per customer are 1 ÷ close rate.

| Channel (all A) | Work | Reports | Calls | Close rate | Customers | Channel cost each | + calls and setup | **CAC** |
|---|---|---|---|---|---|---|---|---|
| Personal reports | 25 h, $1,875 | 40 | 4 | 25% | 1.0 | $1,875 | $2,400 | **$4,275** |
| Routing index | 40 h, $3,000 | 500 | 7.5 | 15% | 1.13 | $2,667 | $3,000 | **$5,667** |
| Launch that does well | 20 h, $1,500 | 600 | 3 | 15% | 0.45 | $3,333 | $3,000 | **$6,333** |
| Community answers | 30 h, $2,250 | 200 | 3 | 15% | 0.45 | $5,000 | $3,000 | **$8,000** |

The worst channel pays back in 8,000 ÷ 1,500 = **5.3 months**. The LLM adds at most $4.50 a day, about $137 a month, because of the cap.

Shared reports cost nothing extra. If 5% of reports are shared, each is opened 8 times and 20% of those people run their own (A), then 100 reports bring 100 × 0.05 × 8 × 0.2 = 8 more. Helpful, not viral.

## Conversion needed to be profitable

I want CAC below a third of lifetime profit: $12,000. Take the most expensive channel, community answers, at 2,250 ÷ 200 = $11.25 a report, with a 15% close rate:

```
11.25 / r  +  225 / 0.15  +  1,500  ≤  12,000
11.25 / r  ≤  9,000
r  ≥  0.125% of reports become customers
```

| Step | Break-even | Plan (A) |
|---|---|---|
| Report → call | 0.83% | 1.5% |
| Call → customer | 15% | 15% |
| Report → customer | 0.125% | 0.225% |


## $1M ARR in 18 months

```
1,000,000 / 144,000        = 7 customers at month 18
about 25% lost on the way  = 10 customers signed   (24-month life, signed evenly over time)
10 / 0.15                  = 67 calls
67 / 0.015                 = 4,450 reports          (about 250 a month)
4,450 / 0.25               = 17,800 visits          (A: 25% finish a report)
```

That traffic is realistic. These are the things that would have to be true:

1. **Big enough customers.** The average customer still has $15,000 a month left after the cuts. At $5,000 we would need 21 customers, not 7. This is the assumption I trust least.
2. **They sign a commitment** just after learning their usage can drop by half. Meterline should offer to commit to the lower number, not the old one.
3. **Meterline really buys at 30% off.**

**A warning about the headline.** $1M ARR here is mostly money passed on to model providers. Seven customers bring only 7 × $18,000 = **$126,000 gross profit** a year. Reaching $1M in gross profit would take 56 customers, about 8 times the reports. I would show both numbers, and charge properly for the gateway, whose value does not shrink when tokens get cheaper.
