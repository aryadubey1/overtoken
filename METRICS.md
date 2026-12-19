# Metrics

## North Star: useful reports a week

A **useful report** is a finished report that shows more than $1,000 a month in savings **and** that someone acted on: they saved it by email, opened its link from another browser, or asked for a call.

Both halves matter. Large savings alone can come from people trying made-up numbers. Actions alone can come from hobby projects that Meterline cannot serve. Together they count teams with a real problem who believed the answer, and Meterline's calls come from exactly that group.

Daily active users would be the wrong metric. A team checks its bill a few times a year, after an invoice or a price change. Someone who comes back every day has not got their answer.

## Three input metrics

| Metric | Why it drives the North Star | First target (a guess) |
|---|---|---|
| **Finish rate:** visitors who start the form and get a report | Token counts are the hard part. This shows whether the plain-English box helps. | 50% |
| **Fit rate:** reports above $1,000 a month in savings | Shows whether we reach the right teams, not just many people | 15% |
| **Forward rate:** reports opened by someone other than the author | The bill's owner often has to convince someone else. It is also our free growth. | 10% |

One number to watch next to them: the share of reports that say "already lean". If it fell to zero, I would suspect the engine before celebrating.

## What to instrument first

**The step from starting the form to a finished report, and the last field touched before leaving.** If people stop at "input tokens", no amount of traffic will help.

Today the database already gives finished reports, their savings, and email sign-ups by type. It does not record visits, form starts or report opens. I would add those three events with our own cookie-free counter: no IP address, no description text and no email in the events.

After that, record how many AI-filled fields people change. A field that is corrected most of the time means the prompt is guessing badly.

## What would change the direction

After **200 finished reports** from people outside our own network:

- **Fit rate under 5%:** our visitors are too small for Meterline. I would stop launching to general developer audiences and only send personal reports to funded companies.
- **Fit rate fine, but under 2% of the large reports ask for a call:** people like the answer but do not want a commitment. I would stop offering "a call about a discount" and offer a trial of the gateway on one workload instead.

The second is the one I expect to be wrong about. A tool that shows people how to spend less may attract exactly those who do not want to commit to spending.
