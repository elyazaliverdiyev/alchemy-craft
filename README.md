# Alchemy Craft

**A beautiful place to read and write in Obsidian, with a little living physics.** Eleven page styles from book to terminal, a glowing caret that leaves a stream of light behind your words, text that lands like a stone in a dusty room, one-click structure for walls of text, and a whole workshop: Trello-style boards, a Miro-style whiteboard, flowcharts you can walk through and a bookshelf. Everything stays plain Markdown and `.canvas` in your vault.

![Write with light: a stream follows your words](media/stream.gif)

![Paste a paragraph and it lands like a stone in dust](media/dust.gif)

> **中文：** Alchemy Craft 把 Obsidian 变成一个优雅的读写空间：11 种页面风格、书写时发光的光标与粒子流、粘贴文字时的“落石扬尘”动画、一键整理笔记结构，以及看板、白板、可交互流程图和书架。全部是普通 Markdown。
>
> **日本語：** Alchemy Craft は Obsidian を美しい読み書きの場所にします。11 種類のページスタイル、書くと光の粒が流れるキャレット、貼り付けた文章が石のように着地するアニメーション、ワンクリックでのノート構造化、そしてかんばん、ホワイトボード、たどれるフローチャート、本棚。すべてプレーンな Markdown のままです。

![Boards that feel alive](media/board.gif)

## What's inside

| | |
|---|---|
| **Boards that feel alive.** Your own lists (`## headings`, the Kanban plugin format), labels, WIP limits with a fill meter, covers, due dates, repeating cards, templates, archive. Cards hang on pins and sway; a full list throws a card back. | ![Board](media/board.gif) |
| **Algorithms on a clothesline.** Every Mermaid flowchart in your vault hangs as a blueprint. Edit one by clicking its steps: next step, a fork, a link. | ![Workshop](media/workshop.gif) |
| **Walk through a flowchart.** It asks the questions, you click the answers, the path lights up. Made for the moment the situation is happening. | ![Walk through](media/walk.gif) |
| **A Miro-style whiteboard.** Stickies, shapes, connectors (pull one into empty space and a sticky grows), frames, a pen, pictures. Saved as Obsidian `.canvas`. | ![Whiteboard](media/whiteboard.gif) |
| **A bookshelf with weight.** Notes with an `author` stand as spines; carry a book and the others lean, slide and knock like dominoes. Make a book out of notes. | ![Bookshelf](media/bookshelf.gif) |
| **Your Path.** Cards tagged `#goal` with progress rings, everything due today from all boards, a weekly review, and XP as coins falling into a jar. | ![Path](media/path.gif) |
| **Write with light.** The caret glows while you type and the page leans in to follow your words; stop, and it steps back so you see the whole page. | ![Caret](media/caret.gif) |
| **A page that reads like a book.** Eleven text styles (Alchemy, Book, Magazine, Minimal, Notebook, Night, Studio, Letter, Terminal, Scholar, Vivid), each with its own touches: drop caps, pull quotes, washi tape, an airmail border, torn or scalloped sheet edges. One calm, readable line at every width. | ![Stream](media/stream.gif) |
| **Text lands with weight.** Paste or drop a block and it settles like a stone set down in a dusty room: a soft ring, fine dust along the floor, two small clouds. | ![Dust](media/dust.gif) |
| **Structure this note.** A wall of text becomes sections, lists and short paragraphs, offline, with a preview you edit before anything changes, a backup, and Undo. | |

**Install:** Settings → Community plugins → Browse → search "Alchemy Craft". Or copy `main.js`, `manifest.json` and `styles.css` from the latest release into `.obsidian/plugins/artcraft-reader/` and enable it. To get updates before they reach the directory, add `elyazaliverdiyev/alchemy-craft` in the BRAT plugin.

## What's new in 5.62.1

- **Nothing jumps in the View and Focus panels any more.** A choice used to re-draw the panel and throw it back to the top, so the option you pressed slid away. Now the button you pressed stays exactly where it was, even when parts of the panel are added a moment later. This applies to styles, papers, themes and backgrounds.
- **The covers window walks you to a free Google Books key.** Two buttons open the right Google pages ("Enable the Books API", "Create the key"), with one line on what to press on each.
- Style clean-up: the library no longer uses `!important` or CSS multi-columns, which Obsidian 1.4.5 flags. The quotes wall is a grid now.

## What's new in 5.62.0

**Covers in the book's own language, and any cover from the web.**
- A cover is now looked for only by the book's own title, so a Russian book gets a Russian cover or none. Covers of other editions, found through the original title and often in English, are a choice you can switch on.
- "🖼 Covers" opens a small window. There you choose about other editions and can add a free Google Books key: up to 1,000 searches a day, no card needed, and it finds many more editions. Short instructions are included.
- **Any picture from the web.** On a book's title page:
  - "🔎 Search the web" opens an image search for the book (Yandex for the Russian interface, Google for English);
  - "📋 Paste" puts the copied picture on the book;
  - you can also drop a picture onto the open book or onto the book in your hands.

## What's new in 5.61.0

**Mark a book like paper.**
- **Select words on a page** and a small bar appears with the four marker colours (Important, Idea, Question, To do), a margin note 💬, "save as a quote" ❝ and copy.
- **In a book that is a note,** the marking goes right into its text as the plugin's usual highlight markup. It shows in the book and in the note alike.
- **In an EPUB or FB2 book,** markings are kept in the book's companion note, with the page, and drawn on the pages when you read.
- **Click a marking** to change its colour, read or edit its margin note, or remove it. Marks with a note carry a small 💬.
- **Markings with their notes join the quotes wall.**
- Pages are now turned at their outer edges (click or drag a corner), so selecting text never turns a page by accident.
- **Fixed:** a green, blue or purple highlight turned orange in reading view. The page style coloured every highlight the same; now each keeps its own colour.

## What's new in 5.60.1

- The soft light that follows the pointer now lives only in the shelf under the pointer, right where the pointer is. Before, it moved across three shelves at once and only sideways.

## What's new in 5.60.0

**Real covers, books you can read in the library, your own shelves, a reading habit.**
- **Real covers.** "🖼 Covers" finds the cover of every book: Google Books, then Open Library, then the original title through Wikidata. The picture is saved in your vault, in a `covers` folder next to your books, and the spine takes the cover's colour. "Find the cover" and "📷 Your photo" on a book's title page let you change it or use a photo of your own copy.
- **Read book files inside the open book.**
  - PDF pages are drawn as real pages in the spread.
  - FB2 and EPUB books are laid out as text pages in the book typeface.
- **Open where you left it.** Every book remembers its place.
- **Go to any page** with the bar under the book: a slider over the whole book, or "page __ of N".
- **Make the book larger or smaller** with − / +, or Ctrl + wheel. Pages and type are laid out again at the new size, so the text stays sharp and you stay at the same place.
- **Your own collections.** "Collections" shows shelves you name yourself: any topic, faith or interest. None are made for you. Add a book to a collection from its title page, or carry it to that shelf.
- **A reading habit.**
  - "⏱ Reading" in the open book times your reading and logs it by day.
  - The header shows a streak of days in a row, today's minutes and a yearly goal ring. Click the ring to set the goal.
- **Quotes.** "❝ Quotes" gathers every quote from every book onto one calm wall, and the header shows a quote of the day.
- **Light that is alive.**
  - A lamp switch that warms up with a flicker.
  - A soft light that follows the pointer along the shelves.
  - LED strips that breathe.
  - Light that changes with the hour: a cool morning, a bright day, a golden evening and a dim night.
- **Carrying books feels steadier.** The shelf you are heading for brightens, the gap glows like a slot of light, and the gap moves only when the target place really changes.
- **Fixed:**
  - The book that turns above a shelf is truly 3D now; a shadow filter had flattened it.
  - Shelves no longer replay their entrance after every change.
  - Titles that start with a number ("12 Rules for Life") keep the number.
  - A new book is shown and glows right after you add it; the "new" tag marks books added since your last visit.

## What's new in 5.58.0

**A living library.**
- **Carry books by hand.** Pick a book up and it swings with your movement. The books around it step aside to make room, and it lands with a little bounce and a puff of dust. **Drop it on another shelf and its status follows**: carry a book to "Reading now" and it is marked as reading. The order you make is kept.
- **Arrange the room.** "Arrange" opens a box of objects: a vase, a plant, a frame, a candle, a globe, a clock, stones, a bowl, dried flowers and a bookend. Drag them onto any shelf, move them around, and remove one with × or by dropping it back in the box. "Start over" brings back the default layout.
- **See a book from every side.** Rest the pointer on a book: it slides off the shelf toward you, and a copy of it turns slowly in the air above, with its title, author, status and stars.
- **Warmer light.** The shelves are darker, the LED strips brighter, and the light falls onto the books: their tops catch it, their feet sink into shade. Fine dust drifts in the beams.
- **Write from inside a book.**
  - "✍ Note" saves a thought, a quote or a to-do with its page. It goes into the book's note under "Reading notes" and appears among the pages at once. The page you write down also moves your progress forward.
  - "＋ A note on this book" creates a separate note that links back to the book.
  - Notes on a book file (EPUB, PDF, audio) go into a companion note next to it.
- **A click beside the book puts it away**, both the book in your hands and the open book.

## What's new in 5.57.0

**The library becomes a lit living-room wall unit, holds every format, and lets you turn a book in your hands.**
- **A lit oak bookcase.** Light oak shelves, each with a warm LED strip that floods the back panel. Brass plaques name the shelves. Small objects live between the books: a woven vase, a plant, a framed picture, a candle with a flickering flame, a globe, a clock, stacked stones, a brass bowl, dried flowers, a bookend. A few books lean against their neighbours.
- **Many books, many shelves.** A section that does not fit on one shelf continues on the next, laid out to the width of the window.
- **Every format.**
  - A book can be paper, an e-book or an audiobook (`format:` in the note, or one click on the title page).
  - EPUB, FB2, MOBI, AZW3, PDF and DJVU files and MP3 or M4B audiobooks in a Books folder stand on the shelf too. Their status, rating and progress are kept in the plugin's settings.
  - E-book spines are glossy and show their format. Audiobooks sit in a rounded case with headphones.
  - You can listen to an audiobook right in the library, and it remembers where you stopped. PDFs open in Obsidian; other e-books open in your reading app.
  - A filter in the header shows all books, only paper, only e-books or only audio.
- **Turn the book in your hands.** A book you pick flies off the shelf and stays closed in 3D, with its cover, spine, page edges and back. The back shows the title, author, stars, the first lines of your note and the format. Drag to turn it, let go and it keeps turning a little. Click or press "Open the book" and it turns to face you, slides onto the table and opens.
- **Fixed:** a thin light strip at the left edge of the bookcase flickered. The heavy animated lamp layer that caused it is gone.

## What's new in 5.56.0

**The library (Pro): a real bookcase, and books that turn like paper.**
- **A warm walnut bookcase** with a lamp, slow dust in the light, and brass plaques on the shelves: Reading now, Up next, Finished, Set aside. Books you are reading stand face out, with a ribbon that shows how far you are. The rest are spines of different heights and widths, with gold bands, the author at the foot and your star rating on top. Hover a spine and it lifts off the shelf.
- **Open a book:** it slides off the shelf, turns to its cover and flies to you. The cover swings open onto a marbled endpaper with an ex libris plate.
- **The pages are the book's own note.** Your thoughts, quotes and summary are laid out on cream paper in a book typeface, with page numbers and a shadow at the spine.
- **Turn the pages like paper.** Each page is a 3D leaf with a moving shadow and a soft paper sound. Click a page, use the arrow keys, or drag a corner and let go past the middle.
- **The title page keeps track of your reading:** status (Want, Reading, Finished, Set aside), a five-star rating, and the page you are on out of the total. Everything is saved to the note's properties, and the start and finish dates are filled in for you.
- **"+ Add a book"** puts a new note in your Books folder. **"Add to the library"** in a note's file menu puts any note on the shelf.
- **Which notes are books:** a note is a book if any of these holds:
  - it sits in a Books, Книги, Library or Библиотека folder;
  - it has `type: book` (or `book-…`), a `#book` tag or `book: true`;
  - it has an `author` together with a cover, pages, rating, progress or ISBN.
- Without Pro, the bookshelf stays as it was.

## What's new in 5.55.2

- Removed two styles that Obsidian 1.4.5 supports only in part: the typing meter's ring now uses no CSS mask, and the strike through a finished task is a plain line. Obsidian no longer warns about them.

## What's new in 5.55.1

- **The typing meter stays out of the way.** While you type it is hidden and just keeps count. It comes up for a moment only at a milestone or a new record, shows its word of encouragement and melts away slowly. Your records are still in View → While you write → My typing records.

## What's new in 5.55.0

**The typing meter (Pro).** A small live counter at the bottom of the page while you write.
- The characters you typed this session roll up like an odometer, with your speed beside them.
- A ring fills toward the next milestone, and the frame glows warmer the faster you type.
- At 50, 100, 250, 500, 1,000 characters and beyond, the meter flashes a word of encouragement. A new record throws sparks.
- Click it for your records: today, this session, best session, best day, top speed and days in a row. You also get the last two weeks as bars and badges to unlock, from "First thousand" to "Lightning".
- Only typed characters count, not pasted text.
- Turn it on or off in View → While you write.

## What's new in 5.54.0

- **Code windows wrap long lines.** A long line no longer runs off the side, so you can read the whole block without scrolling sideways. Each wrapped line keeps its number, on the first row. A new "Wrap" button next to "Copy" switches wrapping on and off for every code window at once and remembers your choice. Wrapping is on by default.

## What's new in 5.53.0

**Colour groups on the shelf (Pro), like tab groups in a browser.**
- Each group is a coloured bar with a name and a count. Click it to fold or unfold its notes.
- Make a group with "+ Group", or from a note's file menu ("Add to shelf group").
- To add notes, drag them onto a group from the file list, from the open tabs or from the tiles.
- Right-click a bar to rename the group, pick one of nine colours, open all its notes at once, move it up or down, or remove it. Removing a group keeps its notes.
- Right-click a note in a group to move it to another group.
- Renamed and deleted notes are kept up to date.

## What's new in 5.52.0

**A shelf for your key notes, and a calm tab bar.**
- **The shelf (Pro).** A side panel like the side tabs in a browser.
  - On top, your pinned notes sit as small tiles: the note's own emoji, or its first letter on a soft colour. A dot shows which ones are open.
  - Click a tile to jump to its tab, or to open the note if it is not open yet. Ctrl-click or middle-click opens it in a new tab.
  - Below the tiles, all open tabs are listed one per line, with a close button.
  - Pin a note with the "+" tile, from the file menu ("Pin to shelf"), with a command, or by dragging it from the file list onto the tiles. Drag tiles to reorder them.
  - The first time, the shelf starts with the tabs you have already pinned.
- **Calm tabs.** The tab bar at the top no longer runs together:
  - pinned tabs shrink to their icon, like pinned tabs in a browser;
  - a note's leading emoji becomes its tab icon;
  - the dividers are gone, and inactive tabs are quieter.
- **The dock's windows match the rest.** The Pomodoro, Laser, Draw and Sound windows now use the same trays as the View and Focus panels. The timer in the dock looks like the dock's other buttons.

## What's new in 5.51.1

- **The Focus panel is tidy too.** On its Canvas tab, every choice now sits in its own tray, the same as in the View panel: page theme, sections, sheet edge, paper and canvas width. The one you picked is a raised white tile. Rows with two or three choices fill the tray like a switch, and the four widths sit on one line.

## What's new in 5.51.0

**Finished tasks end quietly.**
- The done date that the Tasks plugin adds after a ticked task ("✅ 2026-12-10") now shows as small, faint text, without the big green check. This works in reading view and in the editor. Put the caret on the line and the check comes back, so you can edit it. Your notes are not changed.
- The strike through a finished task is now a thin, half-clear line, so the text stays readable and calm.

## What's new in 5.50.2

- **Fast typing no longer stalls.** The glowing trail used to rebuild every lit letter on each keystroke, so the editor redrew the whole paragraph and restarted dozens of animations. The longer and faster you typed, the more it lagged. Now each lit letter is created once and left alone, and a keystroke touches only the letter you typed: about 70 times less work per key.

## What's new in 5.50.1

- Removed the last `:has()` selector from the stylesheet. The colour grids in the View panel now get a plain class, so Obsidian no longer warns about slow selectors.

## What's new in 5.50.0

**The trail cools like metal, two more caret looks, and the words ahead light up.**
- **The trail cools down.** Fresh letters glow in your style's colour, pass through a muted half tone and only then settle into the text colour, like metal cooling.
- **Two new caret looks** (View → While you write → Caret look, Pro):
  - **Comet:** a bright head at the caret and a thin tapering tail in the gap under the fresh words, never over the letters. The faster you type, the longer the tail.
  - **Neon:** the caret is a glowing glass tube with two coloured outlines and nothing ahead.
- **Words ahead (Pro).** When you write in the middle of a line, the next words take the light's colour for a moment, strongest at the caret and fading to the right, then cool back. It can be turned off in the same section.

## What's new in 5.49.0

**A calmer, softer writing light, and three caret looks to choose from.**
- **A longer wake.** Fresh letters keep their colour about twice as long, so a fast run leaves a long calm trail instead of a short flicker.
- **No more sliding rectangle.** The light ahead of the caret used to have a hard edge and stretched when you typed fast. Now it is one soft cone: brightest at the caret and fading ahead. It glides after the caret instead of jumping letter by letter.
- **Caret look** (View → While you write):
  - **Beam** (free): the soft cone of light ahead.
  - **Halo** (Pro): a thick bright caret in a big glow, with a round cloud right next to it.
  - **Candle** (Pro): a warm flickering light at the caret only, nothing ahead.

## What's new in 5.48.0

**Nothing floats in the View panel any more.**
- Every choice now sits in one tray, like a segmented control: the light styles, paper, page theme, ready-made sets and voices. Before, the words just hung in the air.
- Short choices got a name and became settings lines: Colours, Who sits there, Phrases.
- Single buttons ("Try it on a scratch page", "Show me around") are full-width action lines and are no longer cut off.
- "Sheet on a desk" is a real switch, and the fox's light blade fits on one line with its colours.

## What's new in 5.47.0

**Order and a calm start.**
- **A calm start.** A new install begins with the reading mode and the writing light only. Everything else waits until you turn it on in the View panel. If you already use the plugin, your settings stay as they are.
- **Panels in order.** The Reading & Focus studio and the View panel now look like a tidy folder list. Every option is one row: a small tinted icon, its name, a switch on the right. Choices sit in grids of equal cells, PRO is a small quiet tag, and the tools no longer cut their names.
- **Fountain pen (Pro), a new writing light.** Fresh words appear in blue ink that is wet for a moment and dries into your text colour. No sparks and no layers, just ink on paper. The colours follow the Flexoki palette by Steph Ango.

## What's new in 5.46.0

**A furious dragon, and your note's name written in light.**
- **The dragon of light is alive now.** It bursts out of the line with a roar: a shock ring, jaws wide open, fire in its throat. Then it lunges forward the way you write. Along the way it snaps its jaws and glares with burning eyes that leave streaks. Its mane, back and tail burn like flame, and its claws row through the air. At the end it bursts into the particles of your style. Its colours follow your caret style.
- **Your note's name is written in light (Pro).** When you open a note, its title is written out letter by letter. The same beam you see while typing runs ahead, the letters glow in your style's colour and cool down, and the style's particles rise from them. If your theme draws the title as a card, the card stays whole. The same note is not rewritten again for 10 minutes.
- The light sweep over headings inside the text is gone, so the body of the note stays calm.

## What's new in 5.45.0

**Clear words, light ahead.** The writing light now follows one rule: the light is in front of you, and the words behind you stay clean.
- A wider, softer beam lights the place where your next words go, with fine dust floating in it.
- Behind the caret there is no layer of effects any more: no trace under the words, no haze, no speed lines. The letters you have just typed still glow and slowly cool, and particles rise from above the line, away from the text.
- The dragon of light now flies forward, in the direction you write, just above the line. It has its own on/off switch.
- Heat cools down more slowly when you pause, so a short break does not reset it.
- **Light on headings (Pro).** When you open a note, or a heading comes into view, or you rest the pointer on it, a band of light glides across its letters in the colour of your caret style.
- The View panel's "While you write" section now has the switches for heat, the dragon and the heading light, plus a button that opens a scratch page to try it all.

## What's new in 5.44.0

**Heat, and the dragon of light (Pro).** Write fast without stopping and your words heat up, like a barrel after a long burst:
- warm: fresh letters hold their colour longer, and the trace of light under the words grows;
- hot: speed lines stream back along the line and a heat haze rises over the fresh letters;
- white-hot: the letters burn bright and the beam ahead of the caret reaches further;
- at the very top, a dragon of light uncoils out of the line, swims up in an S and dissolves into the particles of your style (once in a while, so it stays special).

When you pause, the heat cools down. You can turn it off in View → While you write.

Also in this release:
- **The light ahead of the caret is back.** A soft beam lights the place where your next words will go, and the caret is a lit bar again.
- **Fresh letters keep their colour about half a second longer.**
- **A scratch page to try it on.** Use the "Writing light: try it on a scratch page" command, or the button in View → While you write.
- **A CSS fix:** a duplicate declaration that the plugin directory flagged is gone.

## What's new in 5.43.0

**The writing light, rebuilt as one thing.** The light now comes from your words instead of floating next to them:
- the letters you have just typed glow for a moment and cool down to the ink of the page;
- a soft bloom follows the caret on a spring and leaves a short trace of light under the words;
- the particles rise out of the letters you typed, share one gentle current, and move with the page when it scrolls;
- Backspace draws a few motes back into the caret, and the trace of light goes back with the letters.

Each style shows the light its own way. Light leaves violet motes. Sakura petals turn and glide as they fall. Stars leave stardust joined by faint constellation lines. Fireflies blink and wander. Embers throw white-hot sparks that rise and cool from gold to red. Snow drifts down as six-armed crystals with frost glints. Ink leaves wet letters that dry, with drops that splash.

The colours also follow the page you actually see, so "Lights off while typing" now gets real glowing light.

## What's new in 5.42.0

**中文与日本語界面 / Chinese and Japanese interface.** The panels, popovers, menus, buttons, tooltips and notices now show in Simplified Chinese or Japanese (760 interface labels each), and the file list's group labels too. New installs pick the language from Obsidian's own language; anyone can switch in Settings → Alchemy Craft → Language. Longer hints are still in English for now.

## What's new in 5.41.1

- A clearer description and a new front page: the writing stream and the dust effect up top, the page styles and Structure this note in the feature table, and short introductions in Chinese and Japanese.
- Fixed: in the editor, the backlinks block no longer runs past the right edge of the sheet.

## What's new in 5.41.0

**The writing trail is a stream again.** Every caret style now sends a small, steady stream behind the words instead of a stray speck: particles are sized to the line (larger than before), each keystroke releases two or three, and they drift back and up away from the line, so the text you are writing stays clear. Stars twinkle with a soft glow and travel about a hundred pixels on a gentle wave; Light flows as bright points, soft out-of-focus orbs and the odd twinkle, cooling from violet to lavender.

## What's new in 5.40.0

**Dust when text lands (Pro).** Paste or drop a block of text (30+ characters) and it lands like a stone set down in a dusty room: the lines drop into place with a small bounce, a soft ring runs out around them, fine dust sprays sideways along the floor and from the corners, slows in the air and settles, and two small clouds roll out from the lower corners. Warm grey on a light page, pale on a dark one; off with "reduce motion". Toggle in View → While you write.

**Larger caret particles.** The luminous caret's particles now scale with the line, so a large font or the typing zoom no longer shrinks them to dust.

**Structure this note, improved:** long list items are split (the first sentence stays the item, the rest follows as short paragraphs inside it), leading terms in items go bold, long sections under an existing heading get sub-headings, and the preview says plainly when a note is already well structured. It is now also in the reading view's right-click menu and in Focus → Tools.

## What's new in 5.39.0

**Structure this note (Pro).** A wall of text is hard to read whatever it looks like, so Alchemy Craft now proposes a structure, offline and by rules, and changes nothing until you accept the preview:
- long paragraphs split into 2-3 sentences;
- enumerations ("1) ... 2) ...", "first ..., second ...", "Intro: a; b; c") and columns of short lines become lists;
- a leading term ("Focus - ...", "Result: ...") goes bold;
- a note with no headings gets section headings: a short "...:" line before a list or a leading term becomes the heading, transition words are dropped, and every heading can be edited (or emptied) in the preview.

Frontmatter, code, existing headings, lists, quotes, callouts and tables stay exactly as they were. A backup is saved to the plugin's backups folder first, and an Undo button follows. Run it from the command palette, the editor's right-click menu or a note's menu in the file list.

## What's new in 5.38.0

**Sheet edges.** Focus → Note Style → Sheet edge: As style, Rounded, Soft, Square, and in Pro Torn, Pinking, Scallop, Airmail, Spiral and Window. Torn, pinking and scallop edges are drawn in the paper's own colour above and below the sheet.

**Each text style has its own touches:**
- every note closes with an end mark in the style's glyph (❦, ■, ☾ · ✧, ✉, -- EOF --, ∎, ● ● ●...), and breaks wear the style's ornament (⁂, ❧, ■ ■ ■);
- Book: a torn deckle edge, an ornament under each chapter, the first line of a section in small caps;
- Magazine: a pull quote between heavy rules and a red kicker above chapters;
- Notebook: a spiral of punched holes and a strip of washi tape holding the page;
- Letter: an airmail border; Terminal: a window bar and a blinking caret; Scholar: a double rule framing the page and § before chapters;
- Night: headings that glow like a lamp; Studio: a fine accent rule across the top; Vivid: a sunrise strip across the top; Minimal: a thin dash leading each chapter.

## What's new in 5.37.0

**Vivid (Pro), a colourful text style that still reads like a book.** Every section carries its own hue (coral, amber, teal, blue, violet, rose), threaded with restraint through what guides the eye while the words stay ink:
- the title in a soft sunrise gradient;
- chapter numbers in a hue pill, with a short gradient stroke under each chapter;
- numbered steps in tinted tiles, bullets as hue dots;
- bold words with a light hue marker under their lower half;
- links, code chips and table headers in the section's hue;
- quotes with a hue stroke fading down on the faintest tint, and section rules fading at both ends.

**Every text style reads now.** Installed fonts come first, body text sits at 17-19px, Book and Scholar are no longer justified, Notebook keeps handwriting for headings only, Letter's sub-headings are italic serif instead of script, Magazine is calmer, and Terminal's # markers sit on the heading line.

## What's new in 5.36.3

**The text gets the file list's craft:**
- Properties sit on a compact soft panel instead of floating above the text; "Add property" shows on hover.
- Callouts are soft tinted panels with their sign in a small tile of their own colour; they close neatly, and the copy button floats in the corner.
- Tags, property pills and inline code are matching chips with a hairline.
- Section rules span the text column, not the margins.
- Bullets and task circles sit inside the text column, like the numbers do.
- The backlinks footer stays inside the sheet.

## What's new in 5.36.2

**The file list as a table of contents:**
- Each folder icon sits in a small tile tinted with its own colour.
- A "00_" style prefix becomes a quiet number beside the name ("00  Inbox"); renaming still sees the real name.
- Small "Folders" and "Notes" labels head the two groups.
- Chevrons move to the right end of the row and show while the mouse is in the list, so every name starts on one clean edge.
- Loose notes drop the document glyph; item counters are gone.

## What's new in 5.36.1

- **A file list that holds together:** one soft panel instead of rows floating on the sidebar; Inter at book weights in compact rows; folders and loose notes parted by a hairline; open folders step in along a faint guide; the open note is a white pill.
- **The APPROVED stamp** wears the same lime as the active Book Page button.
- **Colour where it guides:** chapter numbers in the accent, sub-chapter numbers softer.
- A heading right under another heading follows closely, so the pair reads as one title block.

## What's new in 5.36.0

**The flow of reading.** One typographic system so the eye glides through a note:
- A refined text face (Segoe UI Variable on Windows, Inter elsewhere), a touch larger, with one vertical rhythm for paragraphs and headings.
- Emoji are words again: text-sized and on the baseline, instead of huge pictures that broke the lines.
- Numbered lists hang a clean accent number instead of a coloured coin; bullet lists step from dot to ring to dash.
- Links are colour plus a hairline underline, with a small ↗ for outside links; no trailing gap.
- Highlights are a soft marker that follows the line; quotes are a quiet aside in readable ink.
- No boxes jumping under the mouse while reading, and blocks finish fading in before you reach them.
- The note map is one colour with your place marked; the file list is set like a table of contents.

## What's new in 5.35.1

The quiet page, finished element by element and checked against its brief:
- **Contrast:** quiet text now meets 4.5:1 on every paper, and links on light paper use a deeper accent (about 5.9:1).
- **Embedded notes** are part of the page: a thin rule and a small title, no second sheet inside.
- **Diagrams** take the page colours in light and dark, sit centred, and their tools appear only on hover.
- **Editor = reading view:** code blocks on the same soft panel, tables full width, callouts without double gaps.
- Links in tables, Bases and footnotes are plain colour; Bases follow the page; no stray scrollbar in callouts; the code window's buttons are readable in the dark.

## What's new in 5.35.0

**The quiet page.** A rethink of how a note looks, so reading is light and nothing argues with the text:
- One continuous, solid sheet instead of a card per section. Sections are parted by air and a hairline. The cards are still one click away (Focus → Note Style → Sections).
- The wallpaper shows only at the edges, under a soft veil of the desk colour.
- Note map and In the margin sit on solid paper, never see-through, and line up with the sheet.
- Properties lose their box: quiet rows, muted labels, "Add property" only on hover.
- Step numbers ("01 //"), figures and dates in the text are ink, not coloured blocks.
- A calm file explorer: no coloured fills or bars, colour only in the small folder icon, faint counters.

## What's new in 5.34.0

**Readable text, every element of a note.** One set of typography rules, applied to everything people write:
- Nested bullet lists step in again, with a faint guide line, and lists are tight instead of airy.
- Callouts each get their own colour and sign (note, tip, warning, danger, success, question, quote...), instead of all looking the same.
- Quotes are calm: a thin rule and softer ink, no tinted box.
- Tables have rules between rows, a quiet header, numbers aligned and right-aligned columns respected.
- Headings 4 to 6 are distinct; tags are soft pills; links have a light underline; done tasks step back.
- In the editor, numbered lists show plain numbers instead of coloured squares.
- **Wallpaper blur is now a choice** (View panel: Off, Soft, Strong), off by default.
- Fixed: the top bar (Stamp, View, Listen...) disappeared behind a wallpaper.

## What's new in 5.33.1

- **A readable line at every width.** Wide, Expanded and Full no longer stretch the text across the screen. The card grows, but the line inside stays at a comfortable length (about 70 to 85 characters) and sits centred, in reading view and in the editor alike.
- Wide and Expanded are a little narrower (920 and 1020 px), and Full fills the space between the side panels up to 1140 px.

## What's new in 5.33.0

- **Calm reading.** With section cards on, everything but the text steps back: the wallpaper behind the cards is softly blurred and dimmed; a chapter title with no text of its own sits on the background as a big label instead of an empty card; one accent only (chapter labels and section numbers), headings inside cards in ink and list markers in grey; a line of about 68 characters on the default width; the side panels stay quiet until the mouse comes to them.
- **Editor:** list indents stay inside the cards; no stray line under the title when properties are hidden.

## What's new in 5.32.5

- **Section cards are back, and better.** The title and properties sit on their own card, and every chapter and sub-chapter is its own card with a coloured heading and strip, on the desk or the wallpaper. Works in reading view and in the editor, follows every style, paper and the dark page. Prefer one continuous sheet? Focus → Note style → Sections → One sheet.

## What's new in 5.32.4

- **Fix:** Note map and In the margin now start exactly level with the page, also in notes with the tasks chip and the reading bar above the page.

## What's new in 5.32.3

- **A clearer tour.** "Show me around" is now one guide, Kitsu, going step by step: how notes look, the note map, the margin, selecting text, right-click tools, focus, the lamp, the timer, sounds, more tools, read aloud. Bigger captions, and every pointer lands on what it talks about.
- **The fox's light blade** no longer casts a ray: with the lamp on she just points the blade at the light.

## What's new in 5.32.2

- **A guided first start.** A few seconds after the first start Kitsu offers a one-minute tour with live cursors ("Show me around"). It is also in Focus → Tools and the command palette.

## What's new in 5.32.1

- **Flow is on from the first start.** New users see the plugin's reading look right away (if you switched it off, it stays off).
- **Quick sketch:** a solid sheet (no more drawing over a see-through page), Ctrl + wheel zooms at the mouse, the wheel or Space + drag moves the sheet, Ctrl+0 resets; the sheet follows the window and the sidebars when they change.
- **Reading view too:** right-click a paragraph for Sketch / Flowchart / Whiteboard here; it goes right after that block.
- **Fix:** flowcharts were hidden inside a code window in the editor; their buttons no longer cover the chart.
- **The fox's light blade:** the ray is brighter and stops at the edge of the lamp's light, so the two lights no longer pile up.

## What's new in 5.32.0

- **Quick sketch.** Right-click in a note → "Sketch here", the Focus tools, or the "Quick sketch" command: a big sheet opens right over the note with a small toolbar (pen with pressure, marker, line, arrow, rectangle, ellipse, eraser, colours, sizes, undo / redo). Ctrl+Enter puts the drawing where the cursor was, cropped to what you drew, as a picture of its own. Esc closes and keeps the drawing for next time.
- **Flowcharts and whiteboards right in the note (Pro).** "Flowchart here" and "Whiteboard here" (right-click, Focus tools or commands) put them at the cursor and open the editor at once. In the editor, hover a board for "Open the board" and a flowchart for "Walk through / Edit".
- **The fox's light blade (Pro).** View panel → Companion: Kitsu holds a glowing blade (five colours). With the lamp on she shines it wherever you move the mouse, with a soft ray from the blade to the light; with the lamp off she twirls it now and then. She puts it out when she falls asleep.
- **Fix:** the side panels could hide for no reason after inserting something into the note.

## What's new in 5.31.0

- **A new page.** In Flow the note is now one sheet of paper on the desk or the wallpaper: no more cards inside a sheet, no white strips that stop at a picture. "Full" width really is full now, and the side panels get their own lanes beside the sheet instead of hiding or covering the text.
- **Text styles that look different.** Alchemy, Book (justified text, a drop cap, small-caps sections), Magazine (a big headline, red kickers, pull quotes), Minimal, Notebook (ruled paper, marker-highlighted headings) and Night (a warm, low-blue page for late reading). New in Pro: Studio, Letter, Terminal and Scholar.
- **A full dark page.** Page theme: as Obsidian, light, or dark (Pro). Everything follows the page: tables, code, quotes, properties and the side panels.
- **Papers.** White, Cream and Paper, plus Linen, Dot grid, Ruled, Kraft and Mist in Pro, each with its own dark version.
- **Side panels stay put.** Note map and In the margin sit at the same height beside the note; a small accidental drag no longer pulls one loose, and a short drag puts it back.
- **Laser and draw no longer switch off by accident.** Only a strong, deliberate left-right shake turns them off now, and the shake can be switched off in the laser and draw menus (Esc and the middle mouse button always work).
- **Pro:** everything that was free stays free; the new styles, papers, the dark page and the caret trails beyond Light are Pro.

## What's new in 5.30.2

- **Small, quiet trails.** The caret trails are tiny again: a few specks right behind the caret that melt within a second, the same size at any zoom. Each style keeps its character: a little sakura petal turns over, stars twinkle, now and then a speck of light catches a spark, an ink drop lands as a small blot.
- **Smooth way back from typing zoom.** The side panels hide while the page moves and fade back in once it rests, the dark fade runs on the GPU, and the page layer is released only after it settles, so the return no longer stutters.
- **Fix:** ink droplets could splash into more droplets without end and slow Obsidian down more and more.

## What's new in 5.30.1

- **Livelier caret trails.** The particles now live on their own across the screen instead of vanishing together when you stop typing. Sakura petals pop out, turn over in the air and drift down; ink drops fly in an arc and splash into blots with droplets; stars burst and twinkle; fireflies wander and pulse; embers rise and cool from yellow to red; snowflakes swirl, the big ones with six arms. In the dark ("lights off while typing") they glow.
- **Fix:** switching the trail while particles were still in the air could stop the trail until a restart.

## What's new in 5.30.0

- **Choose how you write.** View panel → "While you write" (and the plugin settings): the luminous caret on or off; its trail: light, sakura petals, stars, fireflies, embers, snow or ink; typing zoom off, gentle 1.5×, close 1.9× or very close 2.4×.
- **Lights off while typing.** Optional: while you type, the page turns dark and the room around it goes down; stop, and the light comes back. Command "Lights off while typing: on / off".
- **Smoother typing zoom.** While the scale changes, the page moves as one layer instead of being repainted every frame; once it settles it is drawn sharp again.
- **Stickers moved to the margin.** The separate "+ Sticker" button, strip and digest are gone. Your old stickers became margin highlights in their notes (to do / idea / important) with their words as the margin note; a sticker whose passage has changed since was added to the note's general margin note. Everything is in the "In the margin" panel, with "Build a summary".
- **The Alchemist Roastery** ($19 patron tier) now has its own Gumroad product; its key unlocks lifetime Pro.

## What's new in 5.29.0

- **Typing zoom.** While you type in a note, the page leans in (about 1.9×) and follows the caret; a moment after you stop it steps back quickly, so you see what you wrote from a distance. The side panels fade away while it is close. A click or a scroll pulls it back at once. Command "Typing zoom: on / off".
- **Fix: the text size was lost after a restart.** Obsidian keeps the size per device and reads that first; the plugin now saves it there too.
- **A new website** you can play with: cards that swing on their pins, a shelf, a coin jar and the coffee cups.
- The promo video shows the typing zoom.

## What's new in 5.28.3

- **No crypto wallet addresses in the code.** Direct crypto transfers for Pro are gone, and so is the old testnet "record on chain" tab with its contract address. Pro is bought through Gumroad (card, PayPal, Apple Pay) or a @CryptoBot invoice in Telegram.
- **Repository cleanup.** The Solidity contract, its artifact, the deploy guide, the old checkout page and the server function are removed. A new, simpler website.
- **Cleaner CSS.** No `:has()`, `!important`, `clip-path` or masks in the stylesheet: the reading view tags its sections from code instead, so styles stay the same and the page is lighter.

## What's new in 5.28.2

- **Fix: a board whose note is open in two panes** no longer says "The note changed" and refuses to move a card. The two editors sync a moment apart; the board now keeps to one of them.
- **Fix: whiteboard connectors.** The dots on a card's sides stay visible while the cursor travels to them, so pulling a connector no longer grabs the card instead.
- A new README with a short look at every feature, and a clearer description in the plugin directory.

## What's new in 5.28.1

- **Fix:** the field's own placeholder ("New task… Enter") no longer shows through the typing examples; the board set it again on every redraw.

## What's new in 5.28.0

- **The luminous caret.** While you type in a note, the caret glows like a light bar and throws a soft violet beam with drifting dust to the right; it fades a moment after you stop. Light and dark themes have their own light. Command "Luminous caret: on / off".
- **Fields that type their own examples.** While a field of the plugin is empty (the board's quick task, "Add a card", the Sieve, the label search), it types an example in the same light: the typed part is plain, the rest of the idea appears under the beam and fades out, then it is erased and the next example comes. Typing anything replaces it at once.

## What's new in 5.27.0

- **Whiteboards, Miro-style.** A second drawer in the workshop: an endless board with stickies (7 colours), shapes (rectangle, rounded, ellipse, diamond, triangle), text, connectors with labels, frames, a pen and pictures from the vault. Double-click empty space for a sticky, double-click anything to edit it. Pull a connector from the dots on a card's sides to another card, or into empty space, where a new sticky grows. Select with a box, Shift-click to add, resize from the corner, Ctrl+Z / Ctrl+Y, Ctrl+C / Ctrl+V, Ctrl+D, Delete, arrows nudge. Wheel zooms, Space or the middle button moves the board. Keys: V H N S T L P F I. Stickies lean while carried and slap down; deleted things fall off the board.
- **Your Obsidian canvases open there too.** A whiteboard is a normal `.canvas` file: Markdown cards are rendered, their colours and the arrows' sides are kept, and the file is only written when you change something.
- **Algorithms: the chart no longer jumps and gets clipped.** The chart renderer's own zoom fought with the builder's; the builder now handles wheel and dragging alone and sizes the chart by its real extent, so long left-to-right charts fit.
- **Algorithms: full screen** (⛶ in the builder, remembered), and a new algorithm opens with its first step selected.

## What's new in 5.26.0

- **The algorithm workshop.** Every Mermaid flowchart in your notes hangs as a blueprint on a clothesline (they swing when the cursor passes). "+ New algorithm" makes a note with a fresh chart. Toolbar button "Algorithms", or the command "Algorithms: the workshop".
- **A builder by clicking.** Click a step on the chart: edit its text, make it an action, a question or a start/result, give answers their labels and targets, add the next step (it goes in between on a straight line), a fork with two answers, an answer, a link to an existing step, delete a step (its neighbours join up). The chart stays plain Mermaid in the note and is saved as you go. Wheel zooms, dragging moves, ↓/→ turns the chart.
- **Walk through.** The chart leads you one step at a time: questions come with their answers as buttons (keys 1/2/3), the current step glows, the path you took is outlined, the rest fades; Back goes a step back. Made for the moment when the situation is already happening.
- **On every flowchart in a note** (reading view) "▶ Walk through" and "✎ Edit" appear on hover.
- Charts with groups (subgraph) can be walked through; their structure is edited as text.

## What's new in 5.25.0

- **Sizes are right again.** Obsidian 1.15 counts `rem` from 10px instead of 16px, so everything the plugin sized in `rem` had shrunk: file and folder names were 8px. They are back to their intended size and follow Obsidian's text scale.
- **The note's text size follows Settings → Appearance → Font size.** The plugin no longer holds it at a 16.5px minimum, so a smaller size really gives more text on the screen.
- **Page width works.** The width modes were overridden by the base column and changed nothing; now 760 / 1080 / 1220 / Full apply, and Full really takes the whole width. In a tall narrow window (a monitor turned on its side) the text takes the whole width by itself.
- **Board backgrounds.** "🖼 Background" on the board: cork, light linen, white, night, any Flow wallpaper or any picture from the vault, per board or for all boards. On light boards the ink turns dark; on photos the lists get a frosted panel.
- **A cover over the whole card.** In the cover window: "Band" or "Whole card", a coloured tile with a big title, a header for a list.
- AI·Brief is gone from the toolbar (the command stays in the palette).

## What's new in 5.24.0

- **Quests become the Path.** The generic daily quests (words, minutes) are retired; the Path is built from your own cards:
  - **Goals:** every card tagged `#goal` (or `#цель`) in any note, with a progress ring from its sub-tasks. A click opens its board.
  - **Today:** every card due today or late, from all notes and boards; tick it right here (a repeating card brings the next one). "Soon" shows the next three days.
  - **The week's review:** three questions; the answers become a note in `Path/Weekly reviews/` (the next week's main things as tasks), +50 XP once a week.
  - **A jar of coins:** XP in the current level falls into a glass jar as coins with real physics (2 XP a coin, a full jar is a new level). A click shakes the jar; ticking a card drops coins in.
  - A streak of days on which you closed something, the week's numbers, seven days of activity, a short journal. Bitcoin seals are hidden behind a quiet switch.
- **A cleaner toolbar.** Studio and Flow are gone from the toolbar (their commands stay in the command palette); "Quests" is now "Path".

## What's new in 5.23.0

- **Card limits for any list.** Click the counter in a list's head (or ⋯ → "Set a card limit"). The head shows how full the list is as a row of cells: green, amber when nearly full, red when full. A full list throws an extra card back with a shake and says so; its "Add a card" turns into "The list is full · 3/3". Done cards don't take a place (except in a Done list).
- **Covers.** Right-click → "Cover…", or the swatches in the card slip: a colour band on top of the card. A picture in the card or its description (`![[photo.png]]`) becomes the cover by itself.
- **Repeating cards.** "Repeat" in the card slip: every day, on weekdays, every week, month or year (stored as `🔁 every week`, the Tasks plugin format). Tick a repeating card, or drop it in Done, and the next one appears with the next date.
- **Templates.** Right-click → "Save as a template" keeps the card with its sub-tasks and description. 📋 in the "Add a card" box adds it again.
- **Drop a card inside another.** Hold a card over the right part of another card: it is outlined in blue, and the dragged card goes in as its sub-task.

## What's new in 5.22.0

- **Labels that work like Trello.** Every card has a 🏷 button (and "Labels…" on right-click): a label window opens next to the card. A click puts a label on or takes it off at once, 🎨 opens ten colours to pick from, and typing a new name creates a label in the colour you pick. The card slip uses the same window and shows its labels as coloured bars. Labels on cards are bigger and pop in when added.
- **A calmer board.** After an edit only new cards drop in; the others stay still.
- **A bookshelf with weight.** Drag a book off the shelf: it hangs from your hand and swings, the neighbours lean into the gap like a tent, a gap opens where it will go. Put it down: it drops in, the knock runs down the row like dominoes. A flick of the cursor rocks the spines. The shelf remembers your order; a click still opens a book.

## What's new in 5.21.0

- **Your own lists.** A board note's `## ` headings are its lists, the same format as the Kanban plugin, so its boards open as they are. Add a list, rename it with a double-click, change its pin colour with a click, drag it to a new place, delete it (its cards go to the archive). Notes with `board: true` or `kanban-plugin` open with lists; the "By status / Lists" switch works for any note.
- **Cards keep their order.** While a card is dragged, a slot opens where it will land. Sub-cards travel with their parent. "+ Add a card" at the bottom of every list; in a list named Done a card is ticked, and a round tick appears on every card on hover.
- **Labels.** Tags become coloured labels on the card. In the card slip, labels are switched on and off, new ones added, and a click on the small square gives a label another colour. A click on any label folds all labels into thin bars.
- **Description.** A card has a description, kept as indented lines under the task.
- **Search and filters.** Find a card by text, filter by labels, overdue or due soon, hide done cards.
- **A menu on right-click.** Move to a list, set the due date to today, tomorrow or a week from now, archive, delete. "Archive done cards" in a list's ⋯ menu. The archive is a `## Archive` section of the note.
- **More physics.** Cards hang on their pins and sway when the cursor brushes past. A landing card nudges its neighbours. A dragged list swings like a pendulum from your hand. An archived card comes off its pin and drops off the board. A ticked card gets a stamp.

## What's new in 5.20.0

- **A bookshelf.** Your books stand on wooden shelves as spines: colour, a big vertical title, the author at the foot. Hover lifts a book, a click pulls it out. Any note with an `author` property stands here (your reading list); books you made carry a ✦.
- **Make a book from notes.** Take the links of a note (in their order) or a folder, give it a title, an author and a spine colour: a book note appears in `Books/` with its chapters and contents, and goes on the shelf.
- **Read it as a book.** A cover, a contents page, chapters turned like pages (arrows or ← →). "As one note / PDF" puts the whole book into one note of embeds, ready for Obsidian's Export to PDF.
- Commands: "Bookshelf: my books", "Make a book from notes". The Shelf button opens the new shelf.

## What's new in 5.19.0

- **Many boards.** Switch boards at the top of the board. A board is any note with tasks, or a note with `board: true` ("+ Board" makes one, for example "December"), or a **folder**: every note in it becomes a card and the lane is its `status` property. A books board is a folder of book notes: title, author, a coloured cover band; dragging a book to Done writes `status: done`.
- **A card opens into a slip.** Click a card: edit the text, set a due date (stored as `📅 2026-12-05`, the Tasks plugin format), tick and add sub-tasks, delete it, jump to it in the note. Due dates show on the cards: amber when close, red when late.
- **The Sieve 🧺.** Empty your head: one line, one thought. Then every thought comes alone, big, with a few questions: is this my wish or someone else's expectation, will I want it in a year, what happens if I don't do it. Your answers sort it into four stacks: yours to do, later, other people's voices, let go. Keys 1/2/3 answer. Everything is written into the note under "Sieve · date".

## What's new in 5.18.0

- **The fox has a body now.** Grab her with the mouse and she hangs from the cursor on a spring, swaying, tail and ears lagging behind. Throw her: she flies, bounces off the window edges, squashes as she lands on her paws, smiles, and hops home to the dock. A cursor rushing past makes her ears and tail twitch.

## What's new in 5.17.0

- **Rope board, a task board that feels alive.** The Kanban button opens the tasks of the note as paper slips pinned to a cork board, in four lanes: To do `[ ]`, Doing `[/]`, Later `[>]`, Done `[x]`. A slip follows the mouse on a spring, leans with its speed and lands with a bounce; the new state is written into the note.
- **Living strings.** Sub-tasks hang from their parent on jute twine. Pull the red knot of any card to another card to tie a red thread. Strings are real ropes: they sag, swing when cards move, stretch when pulled; grab any string with the mouse, double-click a thread to cut it.
- **Paper grain works in Flow mode.** The grain now lies over the cards and is clearly visible from 35% up.
- **Fix:** the command "Open Note Kanban Studio" did nothing.

## What's new in 5.16.0

- **Highlights work in Live Preview too**, not only in Reading view: plain text, callouts and tables. A selection snaps to whole words. Click an existing highlight to recolour it, add a note or erase it.
- **A new highlight bar**: four colours with names on hover, Note, Card, eraser.
- **Quote cards.** Turn a highlighted passage into a picture for social media: your wallpaper, paper or night background, 1:1, 9:16 or 16:9, copy to clipboard or save to the vault. Command "Quote card from the selected text".
- **42 backgrounds in the gallery.** The open-source [Recordly](https://github.com/webadderallorg/Recordly) wallpaper set (AGPL-3.0 project) appears as previews; a background downloads only when you click it. × hides any of them, "Show hidden" brings them back. Your own pictures stay as they are.
- **The note toolbar stays readable** on bright wallpapers.
- **Fix:** with many tabs open the highlight bar could fail silently (unloaded tabs).

## What's new in 5.8.0

- **Kitsu, the fox companion.** A soft pastel fox sits in the corner instead of the flask. She puts on headphones when music plays and bobs her head on the beat, opens an umbrella in the rain, holds a cup in the cafe, wears a scarf by the fire, puts on round glasses with a book during a focus sprint, hops with hearts when you finish a task, follows your cursor with her eyes, blushes when you hover to pet her and falls asleep when you are away. Switch back to the flask in the View panel.
- **Read aloud with word highlighting.** The "Listen" button (or the headphones ribbon icon) reads the note from where you are, with the system's offline voices. The spoken word is highlighted, the page follows along. Space pauses, Esc stops, speed 0.85× to 1.4×.
- **A tidy dock.** Timer, Focus, Lamp and the equalizer stay; theme, zen, laser, draw, eraser and the rest open with "⋯".
- **Year in review card.** Command "Share card: my year".
- **Equalizer island over the collapsed companion**, four new effects (Aurora, Neon mirror, Ember fountain, Spectrogram).

## What's new in 5.7.0

- **Quest Journal.** XP for what you actually do in the vault: closed tasks, words written, focus minutes. Three daily quests, a weekly boss, a day streak and 13 achievements. Re-ticking the same task on the same day earns nothing.
- **Anchor in Bitcoin.** Any journal entry can be timestamped through OpenTimestamps: only its SHA-256 fingerprint is sent. The `.txt` and `.ots` files in `Alchemy Craft/Proofs` can be checked on opentimestamps.org.
- **Share cards.** "Share my week" / "Share my month" draws a 1080×1350 card (level, streak, tasks, words, focus hours, activity bars, badges), saves it to `Alchemy Craft/Cards` and copies it to the clipboard.
- **Note styles.** Book, Magazine, Minimal, Notebook and Night, in reading view and Live Preview.
- **Presets.** A new user picks Reader, Focus or Life as a game on first start; anyone can switch with the command "Choose a preset".
- **Folder colours.** Right-click a folder → Folder colour.
- **Copy note as AI context.** Path, properties, tags, outline, tasks, links in and out and the text, in one block for Claude, ChatGPT or Cursor.
- **Payments.** Gumroad (card, PayPal).
- **Lighter.** The breathing spine, spine materials and the stack of sheets are gone; decorative animations run only under the pointer; the dock flask sleeps when still. Measured on a 14,800-word note: Obsidian went from about 178% of one core to about 2%.
- **Quieter.** Five main buttons in the tool row (the rest slide out on hover); colours, undo and redo appear in the dock only while a pen tool is on.
- **Fixes.** Graph no longer restarts its physics every 1.2 s; the equalizer no longer mutes audio and video in notes; six windows no longer lose the last seconds of typing; Creator Studio opens; the Pro test drive can no longer unlock Pro for good.

## Install

1. Copy `main.js`, `manifest.json` and `styles.css` into `.obsidian/plugins/artcraft-reader/` in your vault.
2. Reload Obsidian and enable **Alchemy Craft** in Settings → Community plugins.

`data.json` holds your personal settings. Do not share it or ship it with the plugin.

## What's new in 5.5.0

### The page

- **Paper with grain.** The page carries a paper texture: fine grain, soft cloudiness and scattered fibres. It is drawn once by the plugin, scrolls with the text, and a soft pool of light stays fixed to the pane, so the sheet moves under still light. Strength: the *Grain* control in the tool row (0 turns it off). Before 5.5 the grain layer was attached in a way that left it invisible.
- **Ink.** Body text is a near-black with a slight hue instead of pure black, secondary text is no longer washed-out grey. Contrast is about 14:1 for body text and 5:1 for secondary text.
- **Plain page by default.** Headings, quotes and tables are set by type alone: no cards, gradients, coloured side bars or shadows. Figures in the text are marked by weight instead of coloured badges, inline code is a quiet grey chip, a code block is a code block and not a mock application window. The dock and the tool row use one neutral colour and the interface font. The earlier decorated look is one switch away: Focus menu → *Decorated page (heading cards)*.
- **Your font.** The text font chosen in Obsidian settings is used. The plugin used to force its own; that font is now only the fallback.
- **Line breaking.** Paragraphs avoid a lonely last word, headings split into lines of similar length.
- **Quieter chrome.** The tool row under the tab header stays faint until you point at it. File explorer rows have no boxes or coloured side bars; icons are thin outlines in the text colour. The brand tag above the note title is off by default (and its switch in settings now works).
- **Narrow panes.** A split view or a phone used to leave 77 px for text in a 288 px pane, and headings broke in the middle of words. Narrow panes now get their own margins and heading sizes.

### Related notes on threads

Under every note, related notes hang as slips of paper tied by threads to the current note. Arrows show the direction of the link: → a link from this note, ← a backlink, ↔ both, a dotted thread for a note with similar wording and no link.

- The title of each slip is sharp, its text is out of focus. Click a slip and it grows into a reading card with the opening of that note; the text clears block by block. Click the title to open the note (Ctrl-click for a new tab), Esc or a click outside to fold it back.
- The slips move: each is a mass on a spring with a pendulum lean, pushed by a slow wind with gusts that travel left to right. Moving the cursor past them pushes them, scrolling makes them lag and swing back, a slip under the cursor holds still.
- Cost: the motion is simulated a few seconds ahead and handed to the GPU as a finished trajectory, so the main thread is idle between interactions. Measured in Obsidian 1.15: about 11% of one core while the block is on screen (the first, frame-by-frame version took about 40%), 0% when it is scrolled away.
- "Similar" is computed on your device from the words of the notes (stop-words removed, word endings folded). It works for Cyrillic as well as Latin text.
- Off switch: Focus menu in the dock → *Related notes under the note*, or the command *Toggle related notes under the note*.

### Fixes that protect your notes and settings

- The graph button no longer rewrites `.obsidian/graph.json`. It used to replace all your colour groups, forces and filters, once automatically the first time a graph was opened. Now it adds folder colours next to your own groups and touches nothing else.
- The task board (Creator Studio) changed a task by rewriting the whole note from a copy taken when the board was drawn. If the note had changed since, the edit was lost or the wrong line was changed. It now edits one line and checks that the line is still the same task.
- "Clean AI watermarks" removed the joiners inside emoji and inside Persian, Arabic and Indic words, replaced every typographic quote and non-breaking space, rewrote the whole note and copied it to the clipboard. It now removes only invisible characters, in place.
- Stamps, seals and stickers follow a note when it is renamed or moved.
- Text from notes, file names and typed fields is escaped everywhere it is put into the interface (59 places). A note containing HTML could run script inside Obsidian before.

### Other fixes

- Code blocks: lines ran together with their numbers (`1function …{2 const …`). Fixed.
- Ctrl+Z while typing no longer also undoes a drawing.
- Pausing or resetting the timer no longer stops a soundscape you started yourself.
- The header refreshed on every metadata change of any file in the vault; now only for the note on screen, debounced.
- A sealed note could open early by itself when the header refreshed during "hold to open".
- Quest log: two tasks ticked in quick succession produced two blocks with one index; about 29% of blocks did not meet the stated difficulty; the first block was never checked. All three fixed.
- Number badges: `50%`, `10 $`, `5 тыс`, `2 млн` and ranges like `20–30%` were never recognised. Fixed.
- Streaks and alarms use your local day instead of the UTC day.
- Two switches needed two clicks the first time. Night Light compensation did nothing. Both fixed.
- 365-day map had 364 cells and filled an empty today with lifetime totals.

### Honest numbers and names

- "AI tokens saved" was clamped to 15–92% (18–88% in one place) with made-up fallbacks of 58% and 64%. It now shows the real ratio, larger or smaller, and says it is an estimate at 3.8 characters per token.
- "Human Clarity" is renamed "Structure". It counts headings, steps, callouts and links; it does not measure readability. An empty note scores 0, not 58.
- The similar-notes tab no longer says "WASM kernel" or "64-bit SimHash": the old hash dropped the high byte of every character, so Cyrillic text collided. It now uses the same word comparison as the related notes block, over up to 400 recent notes instead of the first 120.
- A pasted transaction hash in the quest log is labelled "saved (not checked by the plugin)" instead of "ON-CHAIN VERIFIED", and an empty field is no longer filled with an invented hash.
- Soundscape tiles are named for what they play. Health claims are removed.
- Commands have plain names without emoji; about two thirds of the emoji in the interface are gone. Tooltips say what a button does in one short line.
- A new user starts with an empty quest log at level 1. The defaults used to contain the author's own goals, 340 XP and level 4.

### Pro activation

- Removed: "any text of 6 characters", "anything starting with IV / VIP- / AC-PRO-", and activation on a network error.
- Built-in promo codes are stored as SHA-256 hashes instead of readable text.
- A paid @CryptoBot invoice must cover the price of the chosen tier.
- Gumroad licence keys are checked with Gumroad; a refunded or charged-back purchase is refused, and one key works on up to 3 devices.
- Offline `ACPRO-` keys are no longer accepted: anyone could compute them from the plugin file.
- Still open, and only a server can close it: promo codes can be shared, and `isPro` lives in `data.json`.

## Network use and payments

The plugin works offline. It connects to the network only for these optional actions you start yourself:

- `api.gumroad.com`: checking a Gumroad licence key you paste, and once a week whether a yearly membership is still active.
- `tsnnckbvxokjmbgfeqdj.supabase.co`: creating and checking a @CryptoBot (Telegram) invoice, redeeming a promo code.
- `a.pool.opentimestamps.org`: only when you press "Anchor in Bitcoin" on a journal entry. Only the SHA-256 fingerprint of that one entry is sent, never its text. This is a free timestamp, not a payment.
- `www.googleapis.com`, `openlibrary.org`, `covers.openlibrary.org`, `www.wikidata.org`: only when you press "Covers" or "Find the cover" in the library. Only the book's title and author are sent (and your Google Books key, if you added one). Wikidata is asked only when you allow covers of other editions. The cover picture is downloaded and saved in your vault, next to your books.
- `raw.githubusercontent.com`: background previews (this repository, `wallpapers/thumbs`) when you open the background gallery, and one background picture from the Recordly repository when you click it. Nothing is sent, only downloaded.

Nothing from your notes is sent anywhere. The free part needs no account.

**No wallet addresses.** Since 5.28.3 the plugin contains no crypto wallet or contract addresses and does not take direct crypto transfers. Pro is bought through Gumroad (card, PayPal, Apple Pay) or a @CryptoBot invoice in Telegram. The plugin never asks for a wallet, seed phrase or private key.

## Known limits

- Tested in Obsidian 1.15 and 1.8.10 on Windows. Not tested on macOS, Linux or mobile.
- System audio for the equalizer is a Windows feature.
- The page stays light in Obsidian's dark theme; the plugin has no dark page yet.
- The key sentence marker works in reading view only. The related notes block works in reading view and in Live Preview.
- `CHANGES-5.5.0.md` lists what was checked, what was not, and what is left for the author.

## License

MIT License © 2026 Elyaz Aliverdiyev

---

## Earlier releases

### 5.4.0

#### The equalizer hears what the PC plays

Click the equalizer pill in the dock. The plugin connects to the Windows output mix, so the meter follows the browser, a player or a game without a microphone and without "Stereo Mix".

- The spectrum is real: 16 bands spaced by octaves from 40 Hz to 16 kHz, computed from the live signal.
- The status dot blinks on bass beats. The command *Toggle cursor lamp pulse on music beats* makes the cursor lamp breathe with them.
- The connection is remembered: once connected, PC audio reconnects on the next launch until you disconnect it.
- How it works: Electron only gives loopback audio together with a screen-video track. The plugin asks for a 16×16 px, 1 fps track and stops it immediately. No screen content is read, nothing is recorded, nothing leaves the computer.
- System loopback is a Windows feature. On macOS and on mobile the button reports that it is unavailable; a microphone can still be chosen in Sonic Studio.

Removed: the old path that kept a full-resolution screen capture running for as long as audio was connected, the PowerShell bridge, and the simulated spectrum that was drawn when no real signal was available.

#### Key sentence marker

In reading view the plugin underlines the sentences that carry the note's subject, so a reader scanning the page lands on them first. The stroke is drawn once, left to right, when the sentence scrolls into view.

- It runs locally on the text of the note. A sentence ranks high when it packs many of the note's repeated, meaningful words; heading words count extra, figures and cue words ("therefore", "важно") add a small bonus.
- About one sentence in six is marked, two per paragraph at most. Tasks, tables, code and short notes are left alone.
- Toggle: Focus menu in the dock → *Key sentence marker*, or the command *Toggle key sentence marker*.
- Reading view only. Live Preview is not marked.

#### Performance

Measured in Obsidian 1.8.10 on Windows, one note open, nothing playing:

| | 5.3.1 | 5.4.0 |
|---|---|---|
| CPU used by the app at rest (one core) | 34–37% | about 2% |
| Screen capture while audio is connected | full screen, continuous | none |

- The equalizer and graph loop now runs only while there is something to draw. With audio connected but nothing playing it checks for sound five times a second.
- Decorative loops (the dock flask, the related-notes footer) run only on hover or while on screen.
- The system "reduce motion" setting is respected.

#### Fixes

- The dock no longer slides off the left edge on windows narrower than about 1200 px. It drops button labels first, then scrolls.
- Disabling the plugin now removes everything it added: body classes, CSS variables, sidebar icons, the paper-grain layer, the footer, window listeners and the background loop.
- Sentence Focus no longer splits a sentence at a decimal point ("1.5", "$4.99") or at "т. е.".
- The 60-second Pro test-drive no longer survives disabling the plugin, and saving settings during the preview no longer writes Pro into `data.json` for good.
- The lamp notice no longer claims a frame rate.

### Before 5.4.0

- **5.3.1**: stylesheet clean-up (parser errors removed).
- **5.3.0**: code blocks as a window with line numbers, palettes and a copy button; related notes under the note; file explorer icons; four-column task board; page width modes and paper grain.
- **5.2.0**: note summary window (summary for people, capsule for AI tools, similar notes).
- **5.0.2**: page surface chips; two-page spread fix; English and Russian templates in the post builder.
- **5.0.1**: button colours; wider Creator Studio with auto-sized fields.
- **5.0.0**: three page surfaces; time capsule; bookshelf; graph view fixes.
- **4.9.0**: 365-day activity map; quest log with an optional test-network record; Creator Studio; 60-second Pro preview.
- **4.8.2**: paragraph cards; Night Light compensation; graph styling; quest log; energy tracker; sketchpad.
- **4.3.4**: focus presets; margin stickers; two-column spread; reading stamp.
