<p align="center">
  <img src="art/banner.jpg" alt="A rendering made to look like a photograph: the box of Maximum Dentist, a Humans &amp; Tax Evasion adventure, stands on a wooden desk beside an old monitor that is running the game. On its cover, under a title in 1980s chrome and pink neon, a roaring and enormously muscular dentist stands on a heap of waiting room chairs with a drill the size of a cannon. An envelope marked $14 is pinned to his chest. Angels climb at him with clipboards, forms, a paper bib, a glass of water and a fern, and a receptionist holds out one more form without looking up." width="960">
  <br><sub>There is no box. The game is real, and it is free.</sub>
</p>

# Maximum Dentist

_Formerly Fourteen Dollars_

**A Humans & Tax Evasion Adventure**

You owe the government fourteen dollars, and you've come to pay it in person. Nobody may take it.

The game was finished, and it was called _Fourteen Dollars_. Then its publisher bought the rights to _Maximum Dentist_, an
action movie, and told the studio on a Friday. The license didn't include the dentist, so he isn't in it. The fourteen dollars is
now the copay. (The publisher and the movie are invented. The rename is real: we didn't like the old name.)

This is a game of corridors, in the first person and in three episodes. The county office is being audited by Heaven, the
only man who can sign your receipt went into a meeting in 2019, and it turns out that somebody has claimed all of humanity
as a dependent. You have a rubber stamp. Nobody is hurt: an angel who has been denied goes back up to appeal. Your health
is caffeine.

For mature audiences, 18 and up.\*<br>
<sub>\*There is nothing in here that would harm a 13-year-old. They just have not suffered enough to enjoy it.</sub>

It's one of the games of the tabletop roleplaying game
[Humans & Tax Evasion](https://humansandtaxevasion.com)™, in which demons play humans.

<p align="center">
  <img src="art/lobby.png" alt="An auditor with wings and a halo, stamped DENIED, in an office lobby. Three more are behind him" width="312">
  <img src="art/garage.png" alt="A parking garage. Two notices are on their way, and the hole punch has just been used" width="312">
  <img src="art/mail.png" alt="A brick mail room, with conveyor belts and two auditors" width="312">
</p>

## The manual

<p align="center">
  <img src="art/manual.jpg" alt="Pages of the manual. Two are from the movie: a storm over a city at night, and the dentist on a roof with his enormous drill, under the words He took an oath. They took his parking space. Two are plain pages from the county: how to start, and the angels" width="940">
</p>

There's a [manual](manual/maximum-dentist-manual.pdf), as there used to be one in the box, and a
[booklet](manual/maximum-dentist-manual-booklet.pdf) of it to print, fold and staple. It was finished on a Thursday, for
_Fourteen Dollars_. The plain pages are from then, and what they say about the game is true. The shiny ones came with the
license. They tell the whole movie, and none of it is in the game.

## Run it

You need [Node.js](https://nodejs.org) 22 or later. There is nothing to install.

```shell
npm run dev      # in a browser, at http://localhost:4370/
npm test
npm run build    # writes dist/, which any web server can serve
```

## Read it

The code is meant to be read. It's plain JavaScript, with no framework, no game engine and no packages. The building is
drawn a column at a time from a floor plan made of letters. There isn't one image file in the game: every wall, angel and
coffee cup is drawn by code when it's first needed. [How it works](docs/how-it-works.md) is a tour, and there are
[cheat codes](docs/cheat-codes.md) and a [walkthrough](docs/walkthrough.txt), which gives everything away.

| Folder            | What's in it                                                      |
| ----------------- | ----------------------------------------------------------------- |
| `src/game/`       | The rules, sixty ticks a second. They know nothing about a screen |
| `src/picture/`    | Draws the game, 320 squares by 240                                |
| `src/sound/`      | Three voices and a drum                                           |
| `src/glass/`      | Shows any canvas on an old television                             |
| `src/machine/`    | The keys, the mouse, the stick, and the loop that runs it all     |
| `content/levels/` | The 21 floors, drawn in letters                                   |
| `content/art/`    | The walls, the angels, the tools and the face                     |
| `content/`        | The writing and the tunes                                         |
| `art/`            | The box, the logos and the screenshots                            |
| `manual/`         | The printed manual, to read or to fold                            |
| `test/`           | Checks every floor, and has a bot play them all                   |

## Rules for changing it

- Nobody dies, and nothing bleeds. An angel is denied, and appeals.
- Every floor can be finished without finding a secret. `npm test` checks that each one can be reached.
- Nothing flashes. What fades, fades once.
- A secret always has a crooked picture on it. It's a joke about offices, and not a test of patience.
- The more serious everybody is, the funnier it gets.

## What it can't do yet

It's played by eye, and somebody who uses a screen reader can't play it. It doesn't save: the menu can start an episode on
any floor instead.

## Privacy and security

The game has no accounts, no server and no trackers, and it stores nothing.

Each change is tested and scanned, and the scans run again every week. The
[OpenSSF Scorecard](https://scorecard.dev/viewer/?uri=github.com/Sunday-Protocol-Games/hate-game-dentist) for this
repository is public. To report a problem, see the
[security policy](https://github.com/Sunday-Protocol-Games/.github/blob/main/SECURITY.md).

## License

The code is under the [Apache License 2.0](LICENSE-APACHE-2.0.txt). The writing, pictures, music, names and
characters are not licensed. [LICENSE.md](LICENSE.md) says which files are which.

AI tools helped to make the code and the pictures, under a human's direction.

---

<p align="center">
  <a href="https://humansandtaxevasion.com"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="art/hte-initials-on-dark.svg">
    <img src="art/hte-initials-on-light.svg" alt="Humans &amp; Tax Evasion" height="90">
  </picture></a>
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
  <a href="https://github.com/Sunday-Protocol-Games"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="art/spg-full-light-ink.svg">
    <img src="art/spg-full-dark-ink.svg" alt="Sunday Protocol Games" height="90">
  </picture></a>
</p>

<p align="center"><sub>Sunday Protocol Games™ and Humans &amp; Tax Evasion™ are trademarks of their owner.</sub></p>
