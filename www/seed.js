// Your chores, rooms and settings. Loaded into the database the first time a professor sets up the castle.
window.CASTLE_SEED = {
 "chores/upstairs-living": {
  "kind": "room",
  "title": "Upstairs Living Area",
  "subtasks": [
   "Pick up and put away any clutter",
   "Dust all surfaces including shelves and furniture",
   "Wipe down any glass surfaces or mirrors",
   "Fold blankets and arrange pillows neatly",
   "Open windows to air out the room if possible",
   "Clean off and wipe down coffee and side tables",
   "Clear off sideboard, piano and table",
   "Wipe down table and chairs",
   "Vacuum thoroughly, including under the table"
  ],
  "points": 25,
  "order": 0
 },
 "chores/kitchen": {
  "kind": "room",
  "title": "Kitchen",
  "subtasks": [
   "Clear countertops of any items",
   "Wipe down countertops and surfaces",
   "Clear and wipe down the sink (clean out drain)",
   "Clear and wipe down table, bench and chairs",
   "Clean stovetop and oven exterior",
   "Sweep or vacuum the floor",
   "Mop the floor",
   "Empty the trash and replace the liner",
   "Put away any clutter or items out of place"
  ],
  "points": 25,
  "order": 1
 },
 "chores/upstairs-bath": {
  "kind": "room",
  "title": "Upstairs Bathroom",
  "subtasks": [
   "Gather cleaning supplies: bathroom cleaner, scrub brush, sponge, gloves and a mop",
   "Remove all items from countertops, shelves and inside the bathtub",
   "Spray bathroom cleaner on the sink, countertops, bathtub and toilet",
   "Put liquid cleaner on the inside rim of the toilet",
   "Let the cleaner sit for a few minutes to break down grime",
   "Scrub the sink, countertops, shower and bathtub with the brush or sponge",
   "Clean the toilet inside and out, including under the rim and around the base",
   "Rinse all cleaned surfaces with water and wipe dry with a clean cloth",
   "Clean mirrors and any glass with glass cleaner",
   "Sweep the floor to remove hair and dirt",
   "Mop the floor, paying attention to corners and behind the toilet",
   "Put everything back on countertops, shelves and in the tub",
   "Throw away trash and empty the trash bin if needed"
  ],
  "points": 25,
  "order": 2
 },
 "chores/downstairs-bath": {
  "kind": "room",
  "title": "Downstairs Bathroom",
  "subtasks": [
   "Gather cleaning supplies: bathroom cleaner, scrub brush, sponge, gloves and a mop",
   "Remove all items from countertops, shelves and inside the shower",
   "Spray bathroom cleaner on the sink, countertops, shower walls and floor, and toilet",
   "Put liquid cleaner on the inside rim of the toilet",
   "Let the cleaner sit for a few minutes to break down grime",
   "Scrub the sink, countertops and shower with the brush or sponge",
   "Clean the toilet inside and out, including under the rim and around the base",
   "Rinse all cleaned surfaces with water and wipe dry with a clean cloth",
   "Clean mirrors and any glass with glass cleaner",
   "Sweep the floor to remove hair and dirt",
   "Mop the floor, paying attention to corners and behind the toilet",
   "Put everything back on countertops, shelves and in the shower",
   "Throw away trash and empty the trash bin if needed"
  ],
  "points": 25,
  "order": 3
 },
 "chores/family-room": {
  "kind": "room",
  "title": "Family Room",
  "subtasks": [
   "Gather cleaning supplies: vacuum, dust cloth and trash bags",
   "Pick up and organize any items scattered around the room",
   "Dust all surfaces including shelves, tables, ledges and electronics",
   "Vacuum the carpet and couches (take off the couch cushions)",
   "Wipe down any glass or mirrors",
   "Empty trash bins and replace liners",
   "Fluff and arrange pillows and cushions",
   "Open windows to air out the room if possible",
   "Return any found items to where they belong"
  ],
  "points": 25,
  "order": 4
 },
 "chores/laundry-room": {
  "kind": "room",
  "title": "Laundry Room",
  "subtasks": [
   "Sort laundry and take it to the right part of the house",
   "Wipe down the tops of the dryer and washer",
   "Take out the garbage",
   "Sweep the floor"
  ],
  "points": 25,
  "order": 5
 },
 "chores/bedroom": {
  "kind": "bedroom",
  "title": "Clean my bedroom",
  "subtasks": [
   "Pick up and put away clothes",
   "Make the bed",
   "Dust all surfaces",
   "Vacuum the floor",
   "Organize any clutter",
   "Empty trash bins",
   "Open windows to air out the room",
   "Wash, dry and put away a load of laundry"
  ],
  "points": 15,
  "order": 0
 },
 "chores/dishwasher": {
  "kind": "chore",
  "title": "Unload and load the dishwasher",
  "subtasks": [
   "Unload clean dishes and put them away",
   "Scrape and rinse dirty dishes",
   "Load dishes, cups and silverware",
   "Add detergent and start it if full",
   "Clean out the sink",
   "Wipe the counter around the sink"
  ],
  "points": 15,
  "minAge": 0,
  "months": [],
  "season": "auto",
  "paid": false,
  "order": 0
 },
 "chores/vacuum-halls": {
  "kind": "chore",
  "title": "Vacuum the hallways and stairs",
  "subtasks": [
   "Pick up anything on the floor",
   "Vacuum the hallways, including the edges",
   "Vacuum each stair, top to bottom",
   "Put the vacuum away"
  ],
  "points": 20,
  "minAge": 0,
  "months": [],
  "season": "auto",
  "paid": false,
  "order": 1
 },
 "chores/van": {
  "kind": "chore",
  "title": "Clean out and wipe down the van",
  "subtasks": [
   "Remove all trash",
   "Put found items where they belong",
   "Wipe down the dashboard, console and door panels",
   "Wipe the cup holders",
   "Shake out or vacuum the floor mats"
  ],
  "points": 30,
  "minAge": 0,
  "months": [],
  "season": "auto",
  "paid": false,
  "order": 2
 },
 "chores/truck": {
  "kind": "chore",
  "title": "Clean out and wipe down the truck",
  "subtasks": [
   "Remove all trash",
   "Put found items where they belong",
   "Wipe down the dashboard, console and door panels",
   "Wipe the cup holders",
   "Shake out or vacuum the floor mats"
  ],
  "points": 30,
  "minAge": 0,
  "months": [],
  "season": "auto",
  "paid": false,
  "order": 3
 },
 "chores/mow-front": {
  "kind": "chore",
  "title": "Mow the front lawn",
  "subtasks": [
   "Walk the lawn and pick up sticks, toys and rocks",
   "Mow in straight rows",
   "Sweep or blow clippings off the sidewalk and driveway",
   "Put the mower away"
  ],
  "points": 40,
  "minAge": 10,
  "months": [
   4,
   5,
   6,
   7,
   8,
   9,
   10
  ],
  "season": "auto",
  "paid": false,
  "order": 4
 },
 "chores/mow-back": {
  "kind": "chore",
  "title": "Mow the backyard",
  "subtasks": [
   "Walk the lawn and pick up sticks, toys and rocks",
   "Mow in straight rows",
   "Sweep or blow clippings off the patio",
   "Put the mower away"
  ],
  "points": 40,
  "minAge": 10,
  "months": [
   4,
   5,
   6,
   7,
   8,
   9,
   10
  ],
  "season": "auto",
  "paid": false,
  "order": 5
 },
 "chores/door-glass": {
  "kind": "chore",
  "title": "Wipe the glass on the front and back doors",
  "subtasks": [
   "Spray glass cleaner",
   "Wipe the inside of both doors",
   "Wipe the outside of both doors",
   "Check for streaks"
  ],
  "points": 10,
  "minAge": 0,
  "months": [],
  "season": "auto",
  "paid": false,
  "order": 6
 },
 "chores/baseboards": {
  "kind": "chore",
  "title": "Wipe down baseboards",
  "subtasks": [
   "Get a damp cloth",
   "Wipe the baseboards room by room",
   "Get the corners and behind doors"
  ],
  "points": 20,
  "minAge": 0,
  "months": [],
  "season": "auto",
  "paid": false,
  "order": 7
 },
 "chores/coat-closet": {
  "kind": "chore",
  "title": "Clean out and organize the coat closet",
  "subtasks": [
   "Take everything out",
   "Toss trash and set aside anything that doesn't belong",
   "Wipe down the shelves and sweep the floor",
   "Hang coats neatly",
   "Pair up shoes and line them up",
   "Sort hats, gloves and scarves into their bins",
   "Return misplaced items to where they belong"
  ],
  "points": 30,
  "minAge": 0,
  "months": [],
  "season": "auto",
  "paid": false,
  "order": 8
 },
 "chores/set-table": {
  "kind": "chore",
  "title": "Set and clear the table",
  "subtasks": [
   "Set plates, cups, silverware and napkins",
   "After dinner, clear everything to the counter",
   "Wipe the table",
   "Push in the chairs"
  ],
  "points": 10,
  "minAge": 0,
  "months": [],
  "season": "auto",
  "paid": false,
  "order": 9
 },
 "chores/switches": {
  "kind": "chore",
  "title": "Wipe down light switches and door handles",
  "subtasks": [
   "Get a disinfecting wipe or cloth",
   "Wipe every light switch",
   "Wipe every door handle, inside and out",
   "Throw away used wipes"
  ],
  "points": 10,
  "minAge": 0,
  "months": [],
  "season": "auto",
  "paid": false,
  "order": 10
 },
 "chores/restock": {
  "kind": "chore",
  "title": "Restock soap and toilet paper",
  "subtasks": [
   "Check both bathrooms for toilet paper",
   "Refill or replace hand soap",
   "Check the kitchen soap",
   "Tell a parent if supplies are running low"
  ],
  "points": 10,
  "minAge": 0,
  "months": [],
  "season": "auto",
  "paid": false,
  "order": 11
 },
 "chores/trash": {
  "kind": "chore",
  "title": "Take out the trash",
  "subtasks": [
   "Collect trash from every bin in the house",
   "Tie the bags and take them to the dumpster",
   "Put new liners in every bin"
  ],
  "points": 15,
  "minAge": 0,
  "months": [],
  "season": "auto",
  "paid": false,
  "order": 12
 },
 "chores/dumpster": {
  "kind": "chore",
  "title": "Put the dumpster out",
  "subtasks": [
   "Roll the dumpster to the curb",
   "Make sure the lid is closed"
  ],
  "points": 10,
  "minAge": 0,
  "months": [],
  "season": "auto",
  "paid": false,
  "order": 13
 },
 "chores/fridge": {
  "kind": "chore",
  "title": "Wipe down and clean out the fridge",
  "subtasks": [
   "Throw away old and expired food",
   "Empty and wash out old food containers",
   "Take out the shelves and drawers that come out, and wash them",
   "Wipe down the inside walls",
   "Put everything back neatly",
   "Wipe the outside and handles"
  ],
  "points": 35,
  "minAge": 0,
  "months": [],
  "season": "auto",
  "paid": true,
  "order": 14
 },
 "chores/steps-porch": {
  "kind": "chore",
  "title": "Sweep the front steps and back porch",
  "subtasks": [
   "Clear off anything left out",
   "Sweep the front steps",
   "Sweep the back porch",
   "Shake out the doormats"
  ],
  "points": 15,
  "minAge": 0,
  "months": [],
  "season": "auto",
  "paid": false,
  "order": 15
 },
 "chores/dinner": {
  "kind": "chore",
  "title": "Plan and help make dinner",
  "subtasks": [
   "Pick a meal and check that we have the ingredients",
   "Help with prep: wash, measure and stir",
   "Cook with a grown-up at the stove",
   "Help set the table",
   "Help clean up"
  ],
  "points": 25,
  "minAge": 0,
  "months": [],
  "season": "auto",
  "paid": false,
  "order": 16
 },
 "chores/rake": {
  "kind": "chore",
  "title": "Rake leaves",
  "subtasks": [
   "Rake leaves into piles",
   "Bag the leaves",
   "Put the rake away"
  ],
  "points": 30,
  "minAge": 0,
  "months": [
   10,
   11
  ],
  "season": "auto",
  "paid": false,
  "order": 17
 },
 "chores/shovel": {
  "kind": "chore",
  "title": "Shovel snow",
  "subtasks": [
   "Shovel the driveway",
   "Shovel the front walk and steps",
   "Spread ice melt if needed",
   "Put the shovel away"
  ],
  "points": 35,
  "minAge": 0,
  "months": [
   11,
   12,
   1,
   2,
   3
  ],
  "season": "auto",
  "paid": false,
  "order": 18
 },
 "chores/toys": {
  "kind": "chore",
  "title": "Clean up toys in the garage and yard",
  "subtasks": [
   "Gather toys from the yard",
   "Put toys in their bins in the garage",
   "Put bikes and scooters in their spots"
  ],
  "points": 15,
  "minAge": 0,
  "months": [],
  "season": "auto",
  "paid": false,
  "order": 19
 },
 "settings/main": {
  "extraBonus": 2,
  "extraCap": 2,
  "goalInterest": 2,
  "prices": {},
  "lastInterest": ""
 }
};
