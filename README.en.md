# RO Survivors: browser edition

[繁體中文](README.md) · **English** · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [日本語](README.ja.md)

RO Survivors is a survival action game inspired by *Ragnarok Online*. Pick a class, fight waves of monsters and choose skills as you level up. This version runs in the browser. You can play alone as a guest with nothing to install and no account.
Anyone can host their own copy. You can import and export your saves and take them with you, so a server shutdown never costs you your progress.

**[Play now](https://ro.philforge.com/)**

**[Join the Discord server](https://discord.com/invite/gnExqbfnj)**

## Saves

On other sites running the game you can also [sign in with an official account](#using-official-accounts-on-other-sites) and share progress, friends and guild with the main site. To keep accounts and progress in your own database, see [Self-hosted accounts and cloud saves](#self-hosted-accounts-and-cloud-saves).

- The title screen has Guest, Sign in and Register tabs. New players register with an email, a password and an emailed code. Once you sign in, the cloud save is the main copy. Sign in with the same email on another device to continue. If only the local save has new progress, it uploads automatically. If both changed, the game tries to back up the local progress to Save History and then loads the cloud save, even if the backup fails. Progress that was never uploaded may be lost. [Cloud save guide (Chinese)](docs/cloud-save.md)
- Selling gear, refining, finishing a stage and picking up loot in a resumable solo stage all queue a sync at once. Rapid changes are uploaded together. Before switching devices, check that character selection says your progress is synced.
- In one browser, the guest profile and each signed-in account have their own characters, storage, stage progress and Save History. Switching to Guest pauses account sync. Switching back to Sign in resumes a session that is still valid. On shared devices, sign out before you leave.
- **Transfer guest progress**: sign in to the destination account and open Cloud Save → Transfer guest progress. Check the characters on both sides and the destination account. Only when you confirm does the game back up the old progress and replace the account's entire save. The guest save is kept, and characters and items are not merged.
- Clearing site data deletes local saves. Each browser and device has its own.
- **Export and import**: choose Export save to preview characters and gear, then Download JSON to keep a file. Choose Import save to pick a JSON file and preview it. Your current progress is replaced only when you confirm Back up and import. Nothing downloads by itself during an import. Afterwards you can download a backup of the previous save.

<img width="255" height="114" alt="Save buttons on the character selection screen" src="https://github.com/user-attachments/assets/152c29d4-9e0c-4f1f-89d8-9cedfa9b5d68" />

## How to play

1. Open the page, wait for it to load and press Start. Choose a class and create a character.
2. In Prontera's Fountain Plaza, walk up to the Expedition Captain and talk to them.
3. Choose the first stage, Prontera Field. Press Depart or the space bar and confirm the difficulty. Regular stages, T3 and T4 included, offer 1×, 2× or 3× speed. In solo battles you can change it at any time.
4. Attacks and skills are automatic. Move to avoid monsters, and choose skills to learn or upgrade as you level up.

To hide or show your shield, open the character's Appearance tab, choose Shield and tap the eye at the top right of the preview. Each character remembers the setting, even after you change shields. Showing the shield again keeps the look you had applied. Hiding it does not affect defense, cards, shield skills or off-hand weapons.

## Game content

- **South Gate Mail Carrier**: walk down and right from the Weapon Dealer to read announcements and event letters. Guests can read public mail. Signed-in players can open Contact admin to write, read replies and claim attachments. An exclamation mark means unread mail or unclaimed rewards. Read and deleted marks on public mail are shared by the characters on one save and are included in backups and cloud saves.
- **Glast Heim Chivalry 1F**: a Chapter 2 expedition (`gl_knt01`, tier 4, Lv 68–72). Play alone, or in a regular or quick party of 2–3 from the South Gate. Each member must have defeated the Dark Hunter with that character in a regular Biolab expedition and have a gear score of at least 580. In a party, everyone gets a copy of the gear (tier 4, item level 72) and cards picked up. The Giant Whisper, Mighty Raydric and Dark Illusion appear at 3, 6 and 9 minutes. The rare Alice has a 20% chance to appear at 4:30, at most once per run. If anyone still lacks her, defeating her rolls once for her egg at a fixed 1%, on Easy too. Pick it up and every member without her can hatch her at the results screen, then take her out from the Pet tab. When you see the illusion lances, sidestep between two warning lines. During Meteor Storm, seven meteors fall on and around you, so leave the circles. With stronger bosses enabled, Dark Illusion also uses Crossed Lances. Move diagonally into a gap. This stage has [seven cards (Chinese)](docs/knights-hall-cards.md).
- **Glast Heim Underprison 2F**: the expedition after Chivalry (`gl_prison1`, tier 4, Lv 72–76). Play alone, or in a regular or quick party from the South Gate. The character must have defeated Dark Illusion in Chivalry 1F and have a gear score of at least 610. The battle takes place in the central cell hall, starting from the south entrance. Skeleton Prisoner, Zombie Prisoner, Injustice, Rybio, Phendark and Zealotus use the original eight-direction animations and the sounds available in the client. Hunter Fly and Cramp reuse existing art with stats made for this stage, and the same monsters elsewhere are unchanged. Boss versions of Rybio and Injustice appear at 3 and 6 minutes, and the MVP Zealotus at 9. She sweeps her whip across a 45-degree cone in front of her, in either direction, and throws thin chains in eight random directions with Chain Dance. With stronger bosses enabled she also teleports next to a player. The chain art and the whip and chain sounds come from the original client. The gear here does not repeat Chivalry's. It adds types that are rare on other tier 4 maps: one-handed swords, spears and axes, whips, instruments, revolvers, books and ten mid and lower headgears. Headgear dropped here is tier 4, and its skill affixes can roll second-job skills. Zealotus drops a special whip. Hunter Fly and Cramp keep their existing cards. The other six monsters drop their original cards. See the [Underprison 2F cards (Chinese)](docs/glast-prison-cards.md).
- **Aliza**: when Alice reaches 910 intimacy (Loyal), the Pet Keeper in the Fountain Plaza or at the South Gate can evolve her. You keep Alice and her intimacy. Aliza starts at 250. When Loyal she gives +2 armor, −2% damage taken and +6% healing from skills and meat. In a party the caster's bonus counts, for themselves and their teammates. Natural regeneration and life steal are unchanged.
- **Auto-refine**: guests and signed-in players can use the smith in the Fountain Plaza or at the South Gate. Filter gear by class, skill and armor slot. The default target is the safe limit of +4. You must choose and confirm +5 or higher yourself, because a failure destroys the gear with its cards and jewels. Pressing Stop, changing gear, closing the window or switching to another tab stops further attempts. Finished results are kept. Cloud accounts also stop when they go offline or another device takes over.
- **Skill testing ground**: talk to its librarian in the Fountain Plaza. Alone, pick one skill, a single Poring or a group, five kinds of chest items and 15 common upgrades. After five minutes you can copy the damage report. Your gear and talents apply. There is no EXP or loot, and nothing is written to the local or cloud save. You can return to the plaza from the pause menu, and an unfinished expedition is kept.
- **Special Dungeon**: this NPC stands between the Expedition Captain and the Festival Host, on the right side of the Fountain Plaza.
- **Large Raid · Dark Lord (test version)**: choose Large Raid at the Special Dungeon NPC to go alone. In a party, the leader sets it as the destination at the South Gate, which opens a fourth and fifth slot. You can depart once everyone is ready, even if that is only the leader. Regular expeditions still allow one to three players. Pick 10 upgrade cards and fight Dark Lord right away. The test gives no EXP, loot or Glast Heim clear, and the battle is not saved.
  - **Fixed five-player difficulty**: one to five players get 5 minutes at 1× speed. The boss has 2 million HP, 200 base attack and an 80,000 shield. Before damage reduction, its heavy blow deals 440, the arena shockwave 160 to each player, and the shadow burst after a failed shield break 520 to each player.
  - **Parties of four or five**: the tank starts in front with the others on both sides. Teammates close to you fade, and their skills show only the cast motion. You still see your own effects and damage numbers.
  - **Teammate HP**: phones and parties of four or five use a compact list. The color behind each name shows remaining HP and shrinks from right to left. It is green when healthy, yellow at 60% or less and red at 30% or less. The bar above each character uses the same colors. HP just lost stays red for a moment, and a gold frame marks the boss's target. When a member falls, the row shows rescue progress.
  - **Tank stance**: any class can tick it before departing alone, or in the party window before pressing Ready up. It is off by default. You deal 20% less damage, take 15% less and build 5× threat. The member list shows who is using it. Cancel Ready to change it. It lasts only for this raid.
  - **Swordsman, Knight and Crusader** start with Provoke and Endure. A Provoke hit holds the boss for 5 seconds and takes over a heavy blow being cast. Threat is ×3 during Endure. A Crusader with a shield also gets Auto Guard, and each block adds threat equal to 10 times the damage blocked.
  - **Blacksmith**: Crazy Uproar holds the boss for 5 seconds, can take over a heavy blow and gives ×3 threat. While Enlarge Weight Limit is reducing damage, threat is ×5 instead. If both apply, the higher one counts.
  - **Monk**: starts with Chain Combo. Hits from Chain Combo and Combo Finish build ×3 threat. All class bonuses multiply with Tank stance.
  - The arena shockwave hits every living player, so stay near a healer. Acolyte classes start with Heal and Alchemists with Potion Pitcher.
  - Focus the shield when it appears. Break it within 10 seconds to stun the boss for 5 seconds. Otherwise the whole party takes a shadow burst.
- **Goblin Camp Defense**: a tower defense mini-game at the Special Dungeon NPC, open from the Fountain Plaza and the South Gate. Goblins attack along two roads. Hold the camp for about five minutes with up to eight fighters. Bring any character on the same save. Attributes, gear, refines, cards and talents are converted to tower defense stats, and mercenaries with fixed stats fill the missing classes. Class decides role, cost, block count and range. You can earn up to three stars. There is no EXP or loot. The best result and last squad stay on this device and are not in the cloud save. Rules and numbers are in `standalone-tower-defense-rules.js`.
- **Ant Hell**: the Special Dungeon NPC at Prontera's South Gate offers two events. Both are currently against the queen, Maya. The **world boss** opens at 30 minutes past every hour. Everyone fights the same boss on one map, up to 100 players each, alone or as a party that always lands together. The **dungeon boss** opens every hour on the hour, and each player or party fights on their own map. HP, rankings and rewards are separate.
- **Lutie Snow Festival**: the Christmas stage that follows the Lantern Festival. Talk to Santa Claus, to the right of the Festival Host in the Fountain Plaza or at the South Gate, to open gifts, view your collection, make a wish stocking or depart. A hung stocking guarantees Garm, and so does playing in a party. It is tier 4 (Lv 68–72), one step above the Biolab, and drops tier 4 gear. There is no GS requirement, and parties can enter. It uses the original Lutie field, monsters and music, with snow, blizzards and icy ground. Seven bosses have their own attacks, and the rare boss Garm may appear after the Stormy Knight. Boss gifts contain 28 original Christmas costumes. See the [design document (Chinese)](docs/christmas-festival-design.md).
- **Extended classes**: Taekwon, Ninja and Gunslinger are available when creating a character.
- **Endless Tower**: after the Prontera Castle story, Ninjas and Gunslingers can enter once awakened, and Taekwons can become Star Gladiators or Soul Linkers. Other classes also need their second job. Each character defeats the stage MVPs in order, and each one opens 10 floors.
- **Advanced second-job skills** are unlocked one at a time. After choosing a specialization, put at least one point in a skill's purple talent node to add it to the expedition cards. Taking back the last point removes it from new expeditions. When you resume a run, skills and upgrades you already had are kept.
- **Skill damage bonus** applies to solo, party, PvP, duel and other modes that share the damage formula. Second-job skills start at 5% and gain 2 percentage points per upgrade card of that skill, up to 25%. Advanced skills start at 10% and gain 4 points per card, up to 50%. Both reach the limit at the tenth card. First-job skills and healing follow the original rules.

### Sending mail to every player

Add a letter to [mail.json](ro-survivors-frontend-2026-12-02/mail.json) in the existing format and publish your site. Players see it when they enter the South Gate or reopen the mailbox. Keep old letters so players can read them again. Give each letter a unique, permanent `id` (lowercase letters, digits and hyphens), and keep the same `id` when you edit one. Dates use `YYYY-MM-DD` and set the order. A future date still appears at once. `title` and `body` are plain text. If the player's language is missing, English is used, then Traditional Chinese.

The file is public, so leave out personal data and private messages. Public mail has no attachments.

### Player mail and rewards

Sign in, find the Mail Carrier at the South Gate and choose Contact admin → Write. The subject can have 80 characters and the message 2,000, with up to 5 letters per minute. Replies go to the same account's in-game mailbox. Press Refresh to see new replies and letters. The list shows what you have read and claimed. Press Claim to add cards, refining ores and Kafra Points to your account. Never send passwords or sign-in codes.

Guests cannot send mail or claim rewards. On other sites that use official accounts, players are sent to the official site for this. Private letters, replies and claim records stay on the account service and are not exported with saves. Restoring a save from before a claim replaces your storage and does not let you claim again. This feature needs the account service. Publishing only the static site does not enable private mail.

## Friends

Sign in and open Friends at character selection, in the Fountain Plaza or at the South Gate to set your player ID. Send an invitation by entering someone's full player ID, or select a character name at the South Gate. Once accepted, all characters on both accounts share the friendship.

At the top of Friends, choose Set name or Edit name, enter 1–24 characters and save. All characters on the account share this name, and other players may use the same one. Changing it does not affect your player ID or character names. Offline friends still show their name and ID. Players without a name show only their ID.

## Guilds

Open Guild at character selection, in the Fountain Plaza or at the South Gate. Press **Alt+G** on a computer. On a phone in the Fountain Plaza, go through Friends. All characters on an account share one seat. A guild starts with 12 seats and can grow to 16 through research.

The Members tab shows each member's rank, with their current character and location, or the last time they were online (Taiwan time). If there is no recorded time, it shows the last character played.

Select a member's row to see their player ID, last character and any management options you have. Press Whisper on the right to message an online guildmate or read past messages, even if you are not friends. Unread whispers put a red dot on the guild entrance and the Members tab.

Sites with [chat history (Chinese)](docs/cloud-save.md#聊天紀錄) keep the guild's last 100 messages. Members only see messages sent since they joined. Friends and Guild → Members share the same whisper window, which keeps the last 100 messages with each player. You can read them after refreshing, reconnecting or changing devices, even when the other player is offline. Server administrators can read stored messages. Whispers are kept while you are friends or guildmates. When both end, the server deletes the conversation. Temporary whispers sent by selecting a character at the South Gate or with /w are not stored.

Guests can press Sign in inside the guild window. This leaves the guest character, syncs the account at character selection and returns to the guild window. If you have no player ID yet, you can set it there.

- **Creating a guild**: complete the Founding tutorial under Guild at the South Gate to receive an Emperium. Choose an emblem, enter a name of 2–16 characters and confirm to spend it. Typing `/guild "guild name"` in South Gate chat fills in the name. Restoring a character save does not give you another Emperium.
- **Renaming**: only the leader can enter a new name of 2–16 characters under Guild → Info → Rename guild. The first change is free and immediate. Later ones need 5 days in between, and changing the leader does not reset this. Progress, members, emblem, notices and chat are kept. The old name becomes available, and finished battles keep the name used then.
- **Guild level**: all members share guild EXP. Lv.1 to Lv.2 takes 50 points, and each level after that takes twice as much: 100, 200, 400 and 800. The maximum, Lv.6, takes 1,550 in total. Each account can check in once a day under Guild → Info for 5 points, resetting at midnight in Taiwan. Each expedition clear synced to the cloud gives 1 point, up to 5 per account per day, shared across characters and guilds. Press the ! next to the guild level to see sources and today's count. In a guild war, each capture gives 10 points and each enemy player defeated gives 1, without staying to the end. The opening owner's bonus and the final defense bonus do not add guild EXP.
- **Research**: open Guild → Research to see the shared [research tree (Chinese)](docs/guild-design.md#公會研發樹). From Lv.3 each level gives 1 point, 4 in total at Lv.6. Each rank costs 1 point. Only the leader can confirm, and points cannot be refunded. Expansion adds 1 seat per rank, up to 4. Emergency Call, Crystal vitality and Crystal recovery have 1 rank each. Monster research is not open yet. Research does not use merit.
- **Guild skills**: the leader can allow a rank to use guild skills under Guild → Ranks. The leader and permitted members can use Emergency Call from Status during a guild war to revive fallen members at once. The whole guild has 1 use per battle.
- **Emblems**: choose from 20 built-in designs when creating a guild. From **Lv.2** the leader can press Upload image to choose a PNG, JPG, WebP or BMP of up to 5 MB, drag and zoom it, check the 64 × 64 emblem and 20 × 20 nameplate previews and press Apply. Later changes are under Guild → Info → Change emblem and must be submitted for review. The current emblem stays until approval, and a new guild shows its built-in design first. Reasons for rejection appear under Info. Below Lv.2, the old image and review record are kept and the built-in design is shown. The approved image returns when the level is reached. From Lv.2, saving a built-in design takes effect at once and cancels the image under review. The original file stays on your device. The game receives only the cropped 64 × 64 lossless WebP, with full color and transparency.
- **Crystal upgrades**: the two sides cost 1 point each, can be researched in any order and stack while you hold the castle. Crystal vitality on the left adds 10% to the Emperium's maximum HP. Crystal recovery on the right raises its default recovery from 1% to 2% each time.
- **Joining**: Join a guild lists emblem, level and members / seats. Press Apply to join to send a request. The list is sorted by guild level from high to low, with newer guilds first at the same level. You can also sort by newest, apply by entering the exact name, or accept an invitation.
- **Reviewing requests**: under Guild → Members → Applications and invitations, members who can recruit can whisper to an online applicant or view the gear on their current character. The applicant can answer from Guild → Applications and invitations. This conversation exists only in the current tab and is cleared after a reload or when the request ends.
- **Inviting**: members who can recruit see Invite to guild when they select a South Gate player who has no guild and can receive invitations. They can also invite from the friends list, or enter a player ID under Members.

### Prontera guild war

Open Guild → Info and press Guild war to the right of the guild name. By default a new battle starts every hour on the hour. The actual schedule, opening status, HP, damage and scoring follow the server settings shown under Status. The server calculates damage, reduction, dodge, healing and cooldowns. Multi-hit attacks are settled together. For special effects, see the [battle rules (Chinese)](docs/guild-design.md#同場公會戰).

**Guild merit** is shared by all members and carries over between battles. Breaking the Emperium gives 5 points, defeating an enemy player gives 1, and the guild that owns the castle at the end gets another 100. Status shows what you earned this battle. After a normal finish, available and total merit appear above the Guild war button. Merit still adds up at the maximum guild level. Cancelled battles give none.

**Ranking score** only decides the owner for that battle. Bonuses for owning the castle at the start and defending at the end do not become merit. If the last defender and the final owner differ, the defender gets the ranking bonus and the owner gets the extra merit.

### Expedition Captain and parties of three

- Talk to the Expedition Captain at the South Gate to choose Solo expedition, Party or Quick party. Solo uses your usual stages, difficulty, unlocks and unfinished save, and returns you to the South Gate afterwards. If you are in a party, it first asks whether to leave.
- For a quick party, just choose a map. Difficulty is Normal and speed is 3×. It departs as soon as three players join, or after two have waited 30 seconds.
- Select a player's name at the South Gate to invite them to a party or whisper. They join by accepting with their current character within 60 seconds. If you have no party, one is created first.

## Publishing your own copy from a fork

You can do all of this on GitHub's website: fork the project, set up GitHub Pages and run Auto Sync once. Do every step below in **your own fork**.

### 1. Create your fork

1. Press **Fork** at the top right. Choose your account under **Owner**. You can keep or change **Repository name**.
2. Leave **Copy the main branch only** ticked and press **Create fork**.

![The Fork button at the top right of a GitHub repository](https://docs.github.com/assets/cb-34352/images/help/repository/fork-button.png)

### 2. Set up GitHub Pages

1. In your fork, press **Settings** at the top and then **Pages** in the left menu.
2. Under **Build and deployment**, open the **Source** menu and choose **GitHub Actions**.

![The Settings tab at the top of a GitHub repository](https://github.com/user-attachments/assets/d8148cc3-a834-4b39-905b-039ae3b50829)

### 3. Run the first deployment

Press **Actions** at the top of your fork. If GitHub says workflows are not enabled, press the button to enable them.

![The Actions tab at the top of a GitHub repository](docs/images/github-actions-tab.png)

1. Choose **Auto Sync** on the left. If it says it is disabled, press **Enable workflow**.
2. Press **Run workflow**, keep `main` under **Branch** and press **Run workflow** in the menu.
3. When it finishes, **Deploy RO Survivors to GitHub Pages** starts. Open it under Actions and wait for a green check next to **deploy**.

![Choosing Auto Sync on the left of the Actions page](docs/images/github-enable-workflow.png)

### 4. Open your game

After a successful deployment, go back to **Settings → Pages** and press **Visit site**.

If you kept the repository name, the address is `https://your-account.github.io/ro-survivors-github-page/`. If you renamed it, the last part is the new name.

![The published address and the Visit site button in GitHub Pages](https://github.com/user-attachments/assets/61e44a0a-001b-435a-8226-959319f3d812)

HTTPS sites with the default settings offer guest play and [sign-in with official accounts](#using-official-accounts-on-other-sites). If your fork is older, update it first. No allowlist request is needed.

### How do I update later?

Once enabled, Auto Sync checks about every 20 minutes, though GitHub may run it late. The upstream `main` only holds releases. When there is a new one, Auto Sync updates your `main` and deploys again. To update now, go to **Actions → Auto Sync → Run workflow**, keep `main` and run it. You can also press **Sync fork → Update branch** under **Code**, and the site deploys by itself.

To customize your copy, edit `main` directly and it deploys automatically. When a new release comes out, Auto Sync merges it like Sync fork does. If it conflicts with your changes, it stops and says so in the log. It never overwrites your changes.

### Using your own assets

Put images, sounds and other files in [`custom-assets/`](custom-assets/) under their original path, such as `custom-assets/cards/4001.png`. They are applied and deployed when you push. There is no need to rebuild packs, and they never conflict with Auto Sync. If you edit files in `assets/` directly, some screens still show the old images. To add new assets or move older changes, see the [custom assets guide (Chinese)](docs/custom-assets.md).

<details>
<summary>Do you have an older fork? Update the sync tool once first</summary>

In your fork, go to **Code**, press **Sync fork → Update branch** and run Auto Sync as in step 3 above. The current version deploys straight from `main`, so you no longer need a deployment permission for the `published` branch. You can keep or delete that branch.

Older versions check every 6 hours. The 20-minute schedule starts after you update.

![The Sync fork menu above the file list on a fork's home page](docs/images/github-sync-fork.png)

If your own changes conflict, resolve the conflict first. Do not discard them with **Discard commits**. See the [publishing and sync guide (Chinese)](docs/ci-publication.md).

</details>

### Troubleshooting

- **There is no Run workflow button**: check that Actions are enabled and that **Auto Sync** is selected on the left.
- **Deployment failed**: open the failed run to see why. Fix it and run **Auto Sync → Run workflow** again. If the message says the `published` branch is not allowed to deploy, your fork still has the old sync tool. Update it once as described above.
- **Auto Sync failed with `without workflows permission`**: your fork still has the old sync tool, and this release changed workflow files, which the old tool cannot update. Every scheduled run will fail. Press **Sync fork → Update branch** once as described above.
- **Auto Sync says automation settings changed** (「更新了自動化設定」): GitHub does not let automated runs update workflow files for you. Go to **Code → Sync fork → Update branch** once.
- **Auto Sync says it is waiting for you** (「等待你處理」): when a release needs your attention because of a conflict or a workflow change, it fails and notifies you only once. Later runs succeed and show a reminder in the summary. It recovers after you use **Sync fork**.
- **The site shows 404 for a while**: check that deploy succeeded, wait a few minutes and open it from **Settings → Pages → Visit site**.

For other cases, see the [publishing and sync guide (Chinese)](docs/ci-publication.md).

## Using official accounts on other sites

1. Choose Sign in on the site. You can register or reset your password on the [main site](https://ro.philforge.com/).
   - **From a phone's home screen**: choose the official RO Survivors account option and then Open official sign-in. Check that the address is `ro.philforge.com` and that the game site's address and the six-digit pairing number match on both sides. Then enter your email and password. You only compare the number. You do not type it or receive an email. Never use a sign-in link sent by someone else.
   - **Backup method**: from the home screen you can also sign in with an email code. Receive it at your official account's email and enter it in the game. Never give the code to a site owner or anyone else.
   - **In a regular browser**: choose the official RO Survivors account option. Check that the new window's address is `https://ro.philforge.com/authorize.html`, then enter your email and password. If the browser blocks the pop-up, use an email code instead.
2. Check the site's address, read the permissions and risks, tick “I understand the risks of signing in through this site.” and allow access. If you signed in with a password from the home screen, close the official page when it says Access granted and return to the game. Do not refresh the game while pairing.
3. After syncing you can use your characters, friends, whispers and guild from the main site. The site's guest characters are kept. To replace account progress with guest progress, export a backup first and then use Transfer guest progress.

**Stay signed in on this browser** is ticked by default. When you refresh or reopen the same site in the same browser, a session that is still valid is restored. Switching to Guest pauses sync, and switching back to Sign in resumes it. To stop signing in automatically, choose Cloud Save → Sign out on that site. Before you leave, check that your progress is synced.

Untick it on shared devices. If it is unticked, or the browser blocks cross-site storage, the session works only on the current page for up to 8 hours. Refreshing, closing the page or switching to Guest ends it.

**On other sites, type whispers only in the official whisper window.** It opens when you press Whisper on a friend, a guild member or a South Gate player. At the South Gate you can also type `/w` and a space to choose someone, or `/r` and a space to reply. The site can show unread notices but cannot read whispers, drafts or history through the official authorization. Friends and guildmates still share the last 100 messages. Temporary South Gate whispers are not stored.

**Only allow sites you trust.** A site owner can change the page or imitate input boxes. The site may read whatever you type in its regular chat box, public chat and the guild channel. It can also read and write your game saves and act for you with friends and guilds, including anything your rank allows, such as removing members, researching, transferring leadership or disbanding the guild.

Site owners can keep the default `cloud-save-config.json`. Sites that already changed `allowedOrigins` can use this flow too. If you switch to your own Supabase project, players and guilds are separate from the main site. [Deployment and testing guide (Chinese)](docs/cloud-save.md#分站授權)

## Self-hosted accounts and cloud saves

First publish the game with GitHub Pages. You need your game's address and an SMTP service that can send verification emails. Every step below can be done in the browser. You edit one JSON file in your fork. There is no need to change the game's code, run a game server or ask the main site to allow your domain.

Afterwards, players can register by email, sign in, reset passwords and sync characters. **Accounts and cloud saves are stored in your Supabase project**, so players from the main site must register again on yours. [Export important guest saves](#saves) before you test.

### 1. Create a Supabase project

1. Sign in to the [Supabase Dashboard](https://supabase.com/dashboard) and press **New project**. Choose an organization, enter a name, generate a database password and store it safely, choose a region near your players and press **Create new project**.
2. When the project is ready, press **Connect** at the top and note the **Project URL** and **Publishable key** for the JSON file. You can also find the [public key](https://supabase.com/docs/guides/getting-started/api-keys#find-your-keys) under **Settings → API Keys**.
3. Under **Authentication → [Sign In / Providers](https://supabase.com/dashboard/project/_/auth/providers)**, turn on **Allow new users to sign up**, **Confirm email** and the **Email** provider. Save.
4. Under **Authentication → [URL Configuration](https://supabase.com/dashboard/project/_/auth/url-configuration)**, set **Site URL** to the full address you opened with **Visit site**, such as `https://alice.github.io/ro-survivors-github-page/`, and press **Save changes**.

### 2. Create the save and player ID tables

In the same Supabase project, open **SQL Editor → New query**. Open the two files below in order, press **Copy raw file** on GitHub, paste the full content into the SQL Editor and press **Run**. When the first succeeds, open another new query for the second.

| Order | File to copy | Creates |
| --- | --- | --- |
| 1 | [server/cloud-save.sql](server/cloud-save.sql) | `ro_cloud_saves`, which stores account progress |
| 2 | [server/player-profiles.sql](server/player-profiles.sql) | `ro_player_profiles`, which stores player IDs |

In **Table Editor**, choose `public` and check that both tables are there. They will be empty. Then open **Integrations → [Data API](https://supabase.com/dashboard/project/_/integrations/data_api/settings)** and check that the Data API is enabled and **Exposed schemas** includes `public`. The game needs this to read and write saves.

Both scripts only let players access their own data, so keep **Row Level Security (RLS)** on. Each needs to succeed only once. You do not run them again when the game updates.

### 3. Set up the sender and codes

Supabase's [default email service](https://supabase.com/docs/guides/auth/auth-smtp) only sends to members of the project's team. Set up your own SMTP service so other players receive codes. New free projects on the default service also cannot edit the [email templates](https://supabase.com/docs/guides/auth/auth-email-templates).

1. Get a sender address, SMTP host, port, username and password from your email provider.
2. In Supabase, open **Authentication → [SMTP Settings](https://supabase.com/dashboard/project/_/auth/smtp)** and turn on **Enable custom SMTP**. Enter the sender address, the sender name players will see and the four SMTP fields. Save.

<details>
<summary>What do I enter for Resend?</summary>

Follow [Resend's Supabase guide](https://resend.com/docs/send-with-supabase-smtp) to verify your sending domain and create an API key. If you verified `example.com`, enter the following in Supabase.

| Field | Value |
| --- | --- |
| Sender email | `noreply@example.com`, with your own verified domain |
| Sender name | Your site's name |
| Host | `smtp.resend.com` |
| Port | `465` |
| Username | `resend` |
| Password | Your Resend API key. Enter it only in Supabase's SMTP settings |

</details>

Next, open **Authentication → [Email Templates](https://supabase.com/dashboard/project/_/auth/templates)** and edit and save the two templates below. Players type a numeric code into the game. You can paste the same HTML into the **Body** of both.

| Template | When the game uses it | Suggested subject |
| --- | --- | --- |
| **Confirm sign up** | Registering and resending the code | RO Survivors registration code |
| **Magic link or OTP** | Forgotten password, or changing it while signed in | RO Survivors password code |

```html
<p>Your RO Survivors code is <strong>{{ .Token }}</strong></p>
<p>Go back to the game and enter it. Do not share this code with anyone.</p>
```

Keep the braces and the dot in `{{ .Token }}`. Supabase replaces it with the code when it sends the email. Forgot password in the game uses **Magic link or OTP**, so editing only **Reset password** has no effect.

### 4. Edit your fork and deploy again

In **your own fork**, choose `main` under **Code**, open the `ro-survivors-frontend-2026-12-02` folder, open [cloud-save-config.json](ro-survivors-frontend-2026-12-02/cloud-save-config.json) and press the pencil. **Replace the whole file** with the example below and fill in your three values. Do not keep the main site's mail address, Turnstile or advanced settings.

```json
{
  "supabaseUrl": "https://your-project-ref.supabase.co",
  "publishableKey": "sb_publishable_REPLACE_ME",
  "allowedOrigins": ["https://alice.github.io"]
}
```

| Field | What to enter |
| --- | --- |
| `supabaseUrl` | The **Project URL** from step 1. Keep `https://` and do not add `/rest/v1`. |
| `publishableKey` | The same project's **Publishable key**. Copy the whole string starting with `sb_publishable_`. |
| `allowedOrigins` | The protocol and domain in the address bar when players open the game. Keep the brackets and leave out the path and the final `/`. For a custom domain, use for example `["https://play.example.com"]`. |

If your game is at `https://alice.github.io/ro-survivors-github-page/`, the **Site URL** in Supabase is the full address, while `allowedOrigins` here is only `["https://alice.github.io"]`. This list decides whether the page shows the sign-in screen. Player data is protected by the database permissions from step 2.

> **This JSON is public.** Never put a key starting with `sb_secret_`, a `service_role` key, the database password, the SMTP password or your email provider's API key in it.

Press **Commit changes** to commit to your own `main`. Go to **Actions → Deploy RO Survivors to GitHub Pages**, wait for a green check on **deploy** and open the game from **Settings → Pages → Visit site**.

### 5. Test registration, sign-in and sync

1. Check that the title screen shows Guest, Sign in and Register. Under Register, use an email that can receive mail and does not belong to your Supabase project's team, with a password of at least 8 characters. Confirm it and press the register button.
2. Enter the code from the email to finish. Create a test character, wait until character selection says your progress is synced and choose Cloud Save → Sign out.
3. Open **the same game address** on another device or in a private window and sign in with the same email and password. If you see the character, uploading and downloading both work.
4. To test password reset, sign out and press Forgot password. Enter the same email, check that you receive the second kind of code, set a new password and sign in with it.

Players who already have guest characters should sign in on the browser they played in and open Cloud Save → Transfer guest progress. When confirmed, guest progress replaces the account's entire save and the guest save is kept. See [Transfer guest progress (Chinese)](docs/cloud-save.md#切換身分與轉移訪客進度).

### Self-hosting questions

| Problem | Check first |
| --- | --- |
| The game still says accounts are coming soon | Open the game's address in a private window with `cloud-save-config.json` after the final `/` and check that you see your new content. Check the quotes, commas, public key and `allowedOrigins`. Do not clear site data yet, because that deletes guest saves. |
| You receive the emails but others do not | Check that custom SMTP is on and the provider has verified the sender address. Then check the provider's log and quota, and the recipient's spam folder. |
| The email has a link but no number | Go back to step 3 and check that both templates contain `{{ .Token }}` in the Body and were saved. Wait for the countdown and send again. |
| Sign-in works but sync does not | Check that both tables and the Data API from step 2 and the address and key from step 4 belong to the same project. Check that the file has only the three fields in the example. In particular, do not keep the main site's `"saveProtection": true`. |

This setup turns on accounts, player IDs and cloud saves. To add friends, cloud backup history, device takeover or guilds, first set up their tables and services with the [advanced settings (Chinese)](docs/cloud-save.md#啟用) and [guild service (Chinese)](docs/cloud-save.md#公會服務) guides.

## Contributing

Development happens on `dev`, and `main` only holds published releases. Open pull requests against `dev`. The check fails for a PR to `main` that contains unreleased game content.

`SHELL`, `ASSETS` and `PRECACHE` in `ro-survivors-frontend-2026-12-02/sw.js` are placeholders in git. `scripts/precache.py` computes them from the actual files: the local server `serve_local.py` does so each time it serves `sw.js`, and deployment writes them into the published copy. You do not need to update `sw.js` when you change game files. Do not commit computed values, because `npm run check:light` rejects them. New top-level `.js`, `.css` and `.json` files are cached for offline play automatically.

Interface text is keyed by its Traditional Chinese source: wrap it in `uiText()` and add it to `standalone-ui-en.js`, `standalone-ui-es.js`, `standalone-ui-ja.js` and `standalone-ui-pt-br.js`. `npm test` reports missing translations.

## Mods and extensions

The [extension guide (Chinese)](docs/extensions.md) explains how to register monsters, solo waves, gear drops, translations and scene hooks. An example mod is included and disabled by default. Run `npm run test:startup` to check it and measure how much the title screen loads.

### Private P2P plaza

Press Private P2P plaza on the title screen. A room holds the host and 7 friends, with up to 3 per party. Regular solo play makes no P2P connection.

1. The private plaza connects players directly with WebRTC. When you create an invite or response code, the game gets your connection address through Google STUN. **Others may learn your IP from the code**, so only exchange codes with people you trust.
2. The host creates an invite code and sends it privately to one friend. The friend chooses to join a friend's room, pastes the code and creates a response code. The host pastes that and connects. Each friend needs a new pair of codes, and each exchange must finish within two minutes. Codes from the old mod version do not work.
3. Both sides finish, choose characters with different names from Start and enter the Fountain Plaza. Select a friend to invite them to a party. The leader picks a map with the Expedition Captain, and the members confirm. Private battles only have party chat and return to the Fountain Plaza when they end.
4. The host can press Manage room in the plaza to invite more friends or close the room. Closing the dialog keeps the connection. Closing the tab ends it. After a disconnect, exchange new codes and form the party again.

The host relays character looks, positions, levels, gear scores, messages and battle data, and can read them. Some networks block direct connections. If you cannot connect, try another network and create a new code. The South Gate and quick party use the usual public service.

Add `?nop2p=1` to the address to turn this off for a while. To install and maintain other mods, see the [local list and private plaza interface (Chinese)](docs/extensions.md#私人廣場連線).
