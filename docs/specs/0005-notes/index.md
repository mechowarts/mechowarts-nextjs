# 0005. Notes

**Date**: 2026-12-25
**Status**: In Progress

## Summary

Students share their notes by course. Most are free and are a link to Google Drive. An owner can also sell a note. A sold note is kept by us as encrypted page pictures, opens only inside the app, and cannot be downloaded. Any note can point to our slides and books, and to videos and other pages.

## Requirements

- **AC-1**: A student can add a free note with a title, course, topics, a few words about it and a Google Drive link to a file or a folder. No other address is accepted for it.
- **AC-2**: A student can add a paid note with a price of 10 to 2,000 taka and their bKash number. They choose a PDF or photos, look at the result, then publish it.
- **AC-3**: The original PDF never leaves the owner's device. The browser turns each page into a picture and sends the pictures, up to 100 pages and 20 MB for a note.
- **AC-4**: Each page is encrypted before it is stored. Someone who gets only the database cannot read it.
- **AC-5**: A page opens only for the owner, the administrator, and students whose payment was confirmed. Everyone can see the first page of a published note, so they know what they are buying.
- **AC-6**: Every page is sent with the viewer's roll number drawn into the picture by the server. The app offers no download, print or "save picture", and a page has no address that opens by itself.
- **AC-7**: The buyer sends the money to the owner's bKash and writes the transaction ID. The owner sees it, checks their own bKash, and confirms or refuses it. A refused buyer can write a correct ID, also after the note went off sale. The same transaction ID works only once. A payment is written down even when the note went off sale, or the owner lost their login, while the buyer was paying: the money has left by then.
- **AC-8**: The bell tells the owner about a payment to check, and the buyer about the answer. When the administrator deletes a note, it tells the owner and everyone who sent a payment, with the amount, the owner and the transaction ID, because the note no longer shows them. It tells buyers who wait when their owner can't sign in any more, and forgets that once the owner is approved again.
- **AC-9**: A note can list slides and books already in the app, and up to 10 other links with a title. Links must start with https.
- **AC-10**: The list can be narrowed to a semester and a course. Free and paid notes are in it together, and each says which it is.
- **AC-11**: The owner can edit the details of a note, and delete it. A paid note that someone has bought is taken off sale instead, and its buyers keep it. The administrator can delete any note, and is first told how many students paid or wait for an answer.
- **AC-12**: One person may use 60 MB and all notes together 200 MB, so they can never fill the database that the rest of the app needs.
- **AC-13**: The pages work by keyboard, at 320px wide, in dark mode and with reduced motion, and have guides.
- **AC-14**: A paid note can only be bought while its owner can sign in, so that somebody can answer the payment. Otherwise it leaves the list for new buyers, and its page says so without the bKash number. Whoever bought it keeps reading. Whoever waits or was refused reads whom to ask. When Google answers only in part, the owner counts as able to sign in. Before an approval is taken away or an account deleted, the question names their notes on sale and the payments that wait.

## What this protects, and what it cannot

It stops downloads, sharing the link, reading the database, and reading the files from our storage. It cannot stop a photo of the screen or a screenshot, because no website can. The roll number across every page is what makes sharing one a bad idea: the picture says who took it.

## Decision

- **Pictures instead of a PDF.** A browser that shows a PDF has the whole file, so anyone could save it. A picture of one page at a time, marked for one student, gives away far less.
- **Made in the owner's browser.** The server never needs a program that opens unknown PDFs, which is a common way to attack one.
- **AES-256-GCM.** Each note has its own key, worked out from `NOTES_KEY` and the note's id. Each page is tied to its note and number, so pages cannot be swapped.
- **Kept in the database for now.** There is no file service yet. The limit in **AC-12** protects the rest of the app. A file service can replace `note_pages` later without changing anything else.
- **Paid straight to the owner.** The app never holds money that belongs to someone else.

## Data

| Table            | Main fields                                                                                                                   | Rules                                              |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `notes`          | `id`, `roll`, `course_code`, `title`, `topics`, `about`, `drive_url`, `price`, `pay_to`, `state` (draft, published, archived) | Free has a Drive link. Paid has a price and number |
| `note_pages`     | `note_id`, `page`, `width`, `height`, `bytes`, `data` (encrypted)                                                             | Key: note and page                                 |
| `note_links`     | `note_id`, `position`, `slide_id`, `book_id`, `title`, `url`                                                                  | Exactly one of slide, book or address              |
| `note_purchases` | `note_id`, `roll`, `price`, `reference`, `state` (waiting, paid, refused), `created_at`, `decided_at`                         | Key: note and roll. `reference` is unique          |

## Actions

| Action                       | Who                   | Main errors                                |
| ---------------------------- | --------------------- | ------------------------------------------ |
| `courseExtras`               | Any student           | Unknown course                             |
| `saveNote`                   | The owner             | Not a Drive link, bad number, free to paid |
| `PUT /api/notes/[id]/[page]` | The owner, on a draft | Not a picture, too big, notes are full     |
| `finishPages`, `publishNote` | The owner             | A page is missing                          |
| `GET /api/notes/[id]/[page]` | As in **AC-5**        | Not found, for everyone else               |
| `sendPayment`                | A student             | Own note, already bought, ID already used  |
| `decidePayment`              | The owner             | Already decided                            |
| `removeNote`                 | Owner, administrator  |                                            |

**Configuration required**: `NOTES_KEY`, 32 random bytes in base64. Without it, free notes work and paid ones are not offered. **If it is lost, every paid note is lost.** Keep a copy outside Vercel.

## Build plan

1. **Done.** The tables, free notes, links and the list. Satisfies **AC-1**, **AC-9**, **AC-10**, **AC-11**
2. **Done.** Paid notes: pages, encryption, the reader and buying. Satisfies **AC-2**, **AC-3**, **AC-4**, **AC-5**, **AC-6**, **AC-7**, **AC-12**, **AC-14**
3. **Done.** The bell and guides. Satisfies **AC-8**, **AC-13**

## Follow-up

- [ ] Reporting a note that copies someone else's work.
- [ ] A file service, when notes come near 200 MB.
- [ ] Paying inside the app, once there is a payment account.
