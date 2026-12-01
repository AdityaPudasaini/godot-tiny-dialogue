export interface Example {
  id: string;
  title: string;
  text: string;
}

export const EXAMPLES: Example[] = [
  {
    id: "guard",
    title: "Guard: choices and variables",
    text: `# The guard from the README. Pick an answer and watch met_guard change.
label start
Guard: Halt! Who goes there?
choice
- "A traveler." -> traveler
- "None of your business." -> rude

label traveler
set met_guard = true
Guard: Then pass, traveler.
end

label rude
if met_guard -> traveler
Guard: Watch your tone.
end
`,
  },
  {
    id: "shop",
    title: "Shopkeeper: conditions",
    text: `# Conditions: "if name -> label" jumps only when the variable is true.
label start
Shopkeeper: Welcome! Everything here costs a coin.
choice
- "Show me the sword." -> sword
- "Just looking." -> bye

label sword
if has_coin -> buy
Shopkeeper: You need a coin first. Try the road.
choice
- "I found one on the road." -> found
- "Never mind." -> bye

label found
set has_coin = true
Shopkeeper: Let me see... yes, that works.
jump buy

label buy
set bought_sword = true
Shopkeeper: A fine blade. Take care of it.
end

label bye
Shopkeeper: Safe travels.
end
`,
  },
  {
    id: "library",
    title: "Library: hub and jumps",
    text: `# A hub: every topic jumps back to the menu until you can leave.
label start
Narrator: The old library is quiet.
jump menu

label menu
Narrator: What do you do?
choice
- "Read the dusty book." -> book
- "Light the candle." -> candle
- "Leave." -> leave

label book
set read_book = true
Narrator: The pages crumble, but one line is legible: the key is under the candle.
jump menu

label candle
if read_book -> key
Narrator: The candle flickers. Nothing else happens.
jump menu

label key
set has_key = true
Narrator: Under the candle, you find a small brass key.
jump menu

label leave
if has_key -> escaped
Narrator: The door is locked.
jump menu

label escaped
Narrator: You unlock the door and step outside.
end
`,
  },
  {
    id: "tour",
    title: "Syntax tour: every element",
    text: `# Tiny Dialogue syntax tour. Lines starting with # are comments.
label start
: A line with no speaker is narration.
Guide: A line has a speaker, a colon, and text.
set visits = 1
set name = "Traveler"
set lucky = true
set ratio = 1.5
Guide: set stores true, false, numbers and "strings" (see the Variables panel).
choice
- "Take the left path." -> left
- "Take the right path." -> right

label left
Guide: Conditions jump only when a variable is true.
set went_left = true
jump finish

label right
Guide: Labels give every path a name.
jump finish

label finish
if went_left -> left_end
Guide: You went right. Edit the text and watch this change.
end

label left_end
Guide: You went left. Edit the text and watch this change.
end
`,
  },
];
