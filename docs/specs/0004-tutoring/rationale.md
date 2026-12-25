# 0004. Decision record: Tutoring between students

## Context

The owner wants students to be able to pay another student, from the same series or an older one, to teach them a topic. Tutors set their prices and bid on requests. Grade sheets checked by the administrator or a representative make a tutor verified.

The first plan took the lesson money inside the app and kept 5%. The owner changed this: it should work like Upwork, where tutors get free bids for being verified, buy more, or subscribe, and the lesson money is theirs.

Two things carry most of the risk: money, and grade sheets, which are among the most personal papers a student has.

## Options considered

### Option 1: Sell bids, and leave the lesson money to the two students

**Pros**: tutors keep everything. The app never holds other people's money, pays anyone out or refunds a lesson. A simple sale is all it needs from a payment company.

**Cons**: neither side is protected if a lesson goes wrong. Paying to bid can put tutors off in a small department.

### Option 2: Hold the lesson money and keep a share

**Pros**: both sides are protected, and tutors pay only when they earn.

**Cons**: holding and passing on money is the part Bangladesh Bank regulates most. It needs payouts, refunds and someone to settle disagreements every week.

### Option 3: Both, as Upwork does

**Pros**: the most protection and the most income.

**Cons**: all the work and duties of Option 2, plus Option 1.

## Rationale

Option 1 is what the owner asked for, and it removes the hardest part of the first plan. Option 2 can be added later without changing the wall, if students ask for protection.

The balance is a list of entries, not a number that goes up and down. Each entry has a natural name (this request, this order), so doing something twice changes nothing, and every bid can be explained.

A subscription is bought for 30 days at a time instead of being charged again automatically. It needs no stored permission to charge, and nobody pays for a month they forgot about.

Paying never improves a tutor's place in the list. A student should be able to trust that the first name is not simply the one who paid.

Grade sheets go into the database, not a file service. They are few, they are deleted on approval, and there is no second place to secure.

Grades of unverified tutors are hidden instead of being shown with a warning. A typed 4.00 next to a small warning would still win the bid.

## References

- SSLCOMMERZ, papers needed: https://sslcommerz.com/onboarding-requirements/
- bKash developer guides: https://developer.bka.sh/docs
- Not confirmed: which papers bKash asks for, and its fees.
