import type { Choice, Story } from "../types.ts";

const noraTryAgain = "“I’d like us to try again.”";
const noraGoodbye = "“I’m glad I came. I hope you love it there.”";

const platformChoices: Choice[] = [
  { id: "again", label: noraTryAgain, to: "coffee-thursdays" },
  { id: "goodbye", label: noraGoodbye, to: "coffee-next" },
];

const guardedChoices: Choice[] = [
  { id: "again", label: noraTryAgain, to: "coffee-still-love" },
  { id: "goodbye", label: "“Maybe it’s best if we leave it here.”", to: "coffee-take-care" },
];

export const morning: Story = {
  start: "coffee-wake",
  characters: [
    { id: "nora", name: "Nora", summary: "Someone you once loved, with a train to catch." },
    { id: "alice", name: "Alice", summary: "A girl trying to get a birthday card to her grandfather." },
    { id: "rose", name: "Rose", summary: "A designer in her fifties pitching a neighborhood repair workshop." },
  ],
  chapters: [
    { id: "wake", title: "The kitchen light", act: "Morning" },
    { id: "cafe", title: "Two coffees", act: "Morning" },
    { id: "station", title: "The station", act: "Morning" },
    { id: "bakery", title: "The note at the bakery", act: "Morning" },
    { id: "shop", title: "The empty storefront", act: "Morning" },
    { id: "birthday", title: "The birthday card", act: "Evening" },
    { id: "workshop", title: "A place to start", act: "Evening" },
    { id: "dinner", title: "Dinner", act: "Evening" },
  ],
  endings: [
    { id: "late-train", title: "Safe Travels" },
    { id: "thursdays", title: "Will You Visit?" },
    { id: "still-love", title: "I Still Love You" },
    { id: "take-care", title: "Take Care" },
    { id: "number", title: "The Birthday Photo" },
    { id: "six", title: "The Best Birthday Ever" },
    { id: "alice-soup", title: "Enough Soup for Three" },
    { id: "alice-doorstep", title: "Say It Again" },
    { id: "saturdays", title: "Four Saturdays" },
    { id: "key", title: "Room for Someone Else" },
    { id: "rose-radio", title: "Coming In Clear" },
    { id: "rose-window", title: "A Fifth Name" },
    { id: "last-train", title: "The Next Train" },
    { id: "closed-door", title: "The Unopened Card" },
    { id: "shared-table", title: "A Table for Five" },
    { id: "phone-goodbye", title: "Across the Footbridge" },
  ],
  nodes: [
    {
      id: "coffee-wake", chapter: "wake", time: "7:12 AM", place: "Your apartment", checkpoint: true,
      body: [
        "Your alarm goes off at 7:12. You reach for your phone and turn it off.",
        "There’s a voicemail from Nora. You haven’t heard from her in three months.",
        { speaker: "Nora · voicemail", line: "Hey. I’m at the café across from your place. I got you a coffee. Could we talk before I go?" },
        "You look across the street. The café lights are on. Your train leaves in twenty minutes. You promised to present a project at work at nine.",
      ],
      choices: [
        { id: "down", label: "Cross the street to the café", to: "coffee-cafe" },
        { id: "call", label: "Call Nora back", to: "coffee-bakery" },
        { id: "work", label: "Switch off the light and leave for work", to: "coffee-shop" },
      ],
    },
    {
      id: "coffee-cafe", chapter: "cafe", place: "The café", time: "7:15 AM", checkpoint: true, meet: "nora",
      body: [
        "Nora is at your old table by the window. She takes her hand off the second cup so you can reach it.",
        { speaker: "Nora", line: "I still order yours first. I did it last week when I was by myself." },
        "At the next table, a woman wraps a cardboard model in a scarf. A girl in a yellow backpack asks about the bus to Pine Road. The baker points to a cancellation notice.",
        "You’re still holding your keys. You crossed the street so fast you never thought about what you’d say. You sit down. A suitcase wheel bumps your shoe.",
        { speaker: "Nora", line: "My train’s at eight. I meant to tell you before today." },
        "She pats both pockets of her coat. Then she checks them again.",
        { speaker: "Nora", line: "My phone. I borrowed theirs to leave you a message. I must’ve left mine in the cab." },
      ],
      choices: [
        { id: "phone", label: "Call her phone and wait for the cab", to: "coffee-station" },
        { id: "walk", label: "“Nora, why did you really come?”", to: "coffee-table" },
        { id: "alice", label: "Ask the girl why she needs the bus", to: "coffee-interruption" },
      ],
    },
    {
      id: "coffee-station", chapter: "station", place: "The café to Platform 2", checkpoint: true,
      body: [
        "You call Nora’s phone. It rings long enough for her to check her coat again. Then the driver picks up.",
        { speaker: "Driver", line: "Found it on the back seat. I can swing by in ten." },
        "Nora puts both hands around her coffee. You take a sip of yours and wait.",
        { speaker: "Nora", line: "You used to do that. Sort everything out and then forget you had a coffee too." },
        "She smiles when you take another sip. For a while, you watch the rain run down the window.",
        { speaker: "Nora", line: "I wanted to see you before I left. I came by in September, too. I left pears at your door." },
        { speaker: "You", line: "I heard you knock. I wanted to open the door. I couldn’t think what I’d say." },
        { speaker: "Nora", line: "I didn’t have anything ready either. I just knew you’d be home." },
        "You let her finish. She tells you about the move and the apartment she’s only seen in pictures. You ask if she knows what the view is like.",
        "The cab pulls up. The driver hands Nora the phone through the window. She checks her ticket, and you walk to the station together.",
        "Your phone buzzes with a message from work. A colleague asks if they should cover your presentation. You tell them you might be late.",
        "At Platform 2, Nora reaches for the handle of her suitcase. The train is boarding. You have a few seconds to tell her what you want.",
      ],
      choices: [
        ...platformChoices,
        { id: "stay", label: "Ask whether she can take the next train", to: "coffee-next-train" },
      ],
    },
    {
      id: "coffee-table", chapter: "cafe", place: "The café", checkpoint: true,
      body: [
        { speaker: "You", line: "Nora, why did you really come?" },
        { speaker: "Nora", line: "I wanted to see you before I left. Do you mind calling my phone? My ticket’s on it." },
        { speaker: "You", line: "You’ve had three months. Why this morning?" },
        "Nora stops checking the pocket of her coat.",
        { speaker: "Nora", line: "Because I missed you. And I knew if I got on that train without seeing you, I’d wish I’d come." },
        { speaker: "You", line: "So I’m supposed to drop everything when you decide it’s time to talk?" },
        "Nora looks at the coffee she bought you. She takes the shop phone from the owner and calls her own number. The driver says he’ll be back in ten minutes.",
        "By the time Nora sits down again, you can hear the milk steamer from across the room.",
        { speaker: "Nora", line: "I felt silly leaving that message. I was glad when I saw you come through the door." },
        "She glances at the clock. The cab still has a few minutes.",
      ],
      choices: guardedChoices,
    },
    {
      id: "coffee-thursdays", chapter: "dinner", ending: "thursdays",
      body: [
        { speaker: "You", line: "I’d like us to try again." },
        { speaker: "Nora", line: "I’d like that too. I almost asked you to come visit when I left the message. Will you?" },
        "You say yes. Nora squeezes your hand before she gets on the train.",
        "That evening, she calls halfway through dinner. You open your calendar while she tells you how to get from the station to her new place. Before you hang up, you’ve picked a weekend.",
      ],
    },
    {
      id: "coffee-next", chapter: "dinner", ending: "late-train",
      body: [
        { speaker: "You", line: "I’m glad I came. I hope you love it there." },
        { speaker: "Nora", line: "I think I will. I was worried I’d spend the whole train ride wishing I’d said something. I’m glad we talked." },
        "Nora sets the suitcase down and hugs you. You both laugh when it rolls away. The conductor catches it with his shoe.",
        "At dinner, you come across an old photo of Nora laughing with flour on her chin. You remember how the bread stuck to the saucepan. You smile, set the phone down, and finish eating while your dinner’s still warm.",
      ],
    },
    {
      id: "coffee-still-love", chapter: "dinner", ending: "still-love",
      body: [
        { speaker: "You", line: "I’d like us to try again." },
        { speaker: "Nora", line: "I love you. I nearly asked you the same thing before you sat down." },
        "She looks down at her cup for a moment.",
        { speaker: "Nora", line: "We used to do this. I’d tell you why I did something, and we’d spend the rest of the night arguing about whether I meant it." },
        { speaker: "Nora", line: "I want good things for you. I don’t think we should try again." },
        "You let her answer stand. When the cab pulls up, the driver hands Nora her phone. She checks the time, then looks back at you.",
        { speaker: "You", line: "I hope you love it there." },
        "Nora steps close enough to hug you. This time, neither of you is in a hurry to pull away.",
      ],
    },
    {
      id: "coffee-take-care", chapter: "dinner", ending: "take-care",
      body: [
        { speaker: "You", line: "Maybe it’s best if we leave it here." },
        { speaker: "Nora", line: "Yeah. I think it is." },
        "Nora puts on her coat. The driver waves her phone through the café window.",
        { speaker: "Nora", line: "Can I ask you something?" },
        { speaker: "You", line: "Yeah." },
        "She looks at you for a second, then picks up her bag.",
        { speaker: "Nora", line: "I should get going. Take care, okay?" },
        "A wheel on her suitcase catches on the café door. You hold it open. She says thanks, and you tell her to have a safe trip. This time it comes out easily.",
      ],
    },
    {
      id: "coffee-bakery", chapter: "bakery", place: "The café", time: "7:38 AM", checkpoint: true, meet: "alice",
      body: [
        "A cab driver answers Nora’s phone. He says he’ll drop it off at the café. You get dressed while you wait.",
        "By the time you cross the street, Nora has picked up her phone and left for the station. The café owner hands you a lukewarm cup with your name on it. He says Nora had to hurry to make her train.",
        { speaker: "Café owner", line: "She asked me to keep it for you. She was here a while." },
        "Rose makes room at the counter for a girl with a yellow backpack. She’s holding a birthday card.",
        { speaker: "Alice", line: "Dad said I couldn’t go to Grandpa’s. I was going to take the bus, but it’s cancelled." },
        "She opens the card just enough for you to see the yellow paper crown she made for him.",
        { speaker: "Alice", line: "It’s his birthday. I wanted to be there when he opened it." },
      ],
      choices: [
        { id: "bus", label: "“Let’s call your grandpa.”", to: "coffee-birthday-cafe" },
        { id: "box", label: "“Let’s call your dad and ask if we can get you there.”", to: "coffee-birthday-home" },
        { id: "work", label: "Leave the card with the baker and go to work", to: "coffee-card-later" },
      ],
    },
    {
      id: "coffee-birthday-cafe", chapter: "birthday", place: "The café", checkpoint: true,
      body: [
        "The baker slides the shop phone across the counter. You help Alice dial the number she’s written on the back of her card.",
        { speaker: "Alice", line: "Grandpa? Can you come here at six? I have something for you. And don’t eat dinner first." },
        "The baker offers the window table and says there’s time to put a cake in the oven. Alice picks chocolate. You tell her you’ll be back to help set up.",
        "At six, the window has fogged up from the food coming out of the kitchen. Alice gives Grandpa the card, then unfolds the crown and puts it on him herself.",
        "She’s set one extra place beside him. On the folded paper, she’s written Dad.",
        { speaker: "You", line: "Is he staying?" },
        { speaker: "Alice", line: "He said he wasn’t going to Grandpa’s. This is here." },
        "The bell over the door rings. Her dad has come to pick her up. Alice pulls out two chairs, one for him and one for you.",
      ],
      choices: [
        { id: "stay", label: "Pull up a chair and stay for dinner", to: "coffee-eli" },
        { id: "leave", label: "Wish Grandpa happy birthday and head home", to: "coffee-box" },
      ],
    },
    {
      id: "coffee-birthday-home", chapter: "birthday", place: "Pine Road", checkpoint: true,
      body: [
        { speaker: "You", line: "Let’s ask your dad if you can visit Grandpa today." },
        { speaker: "Alice", line: "Can you take me to Pine Road? I know which house." },
        "The baker calls Alice’s dad. He agrees to collect her and take her to Pine Road himself. She asks you to come along for the surprise, and Dad invites you to follow.",
        "On Pine Road, he parks outside a house with a crooked bird feeder. Alice goes straight to the door. Her dad stays in the car.",
        "An older man opens it. Alice holds up the card before he can say hello.",
        { speaker: "Grandpa", line: "Does your dad know you’re here?" },
        { speaker: "Alice", line: "He’s outside." },
        "You look at Alice. She looks very busy undoing the flap on the envelope.",
        "Grandpa hugs her and looks past you at the car. Alice asks whether she can visit again after school. The house smells like tomato soup.",
        { speaker: "Grandpa", line: "I’ll ask your dad. Would you like to come back at dinner?" },
      ],
      choices: [
        { id: "stay", label: "Stay for dinner at Grandpa’s", to: "coffee-soup" },
        { id: "leave", label: "Wait for the card, then head home", to: "coffee-doorstep" },
      ],
    },
    {
      id: "coffee-eli", chapter: "dinner", ending: "six",
      body: [
        "You pull up a chair. Alice’s dad is still standing by the table when Grandpa tries to cut the cake with a butter knife.",
        { speaker: "Dad", line: "You’re going to ruin the icing. Here, give me that." },
        "He takes the knife and sits down in the chair Alice saved him. Grandpa turns the cake so his son can start on the side without any candles.",
        "Alice counts them both in for Happy Birthday. Her dad comes in a beat late, and Grandpa laughs so hard his paper crown slips over one eye. Alice sings the last line twice while he fixes it.",
        "By the time the baker starts clearing plates, Dad has his coat off. Alice scrapes a last bit of icing onto her fork.",
        { speaker: "Dad", line: "Want another coffee, Dad?" },
        { speaker: "Grandpa", line: "If you’re having one." },
        "Alice leans over while her dad goes to order two coffees.",
        { speaker: "Alice", line: "I think this is Grandpa’s best birthday ever. We should ask him when he finishes his cake." },
        "Grandpa’s heard her. He puts his fork down.",
        { speaker: "Grandpa", line: "You can ask me now." },
      ],
    },
    {
      id: "coffee-box", chapter: "dinner", ending: "number",
      body: [
        "You wish Grandpa happy birthday and reach for your coat. Alice’s dad has stopped beside the table. As you leave, you see him look down at the place card.",
        "That evening, the baker sends you a photo Alice wanted you to have. Grandpa is holding up her card, his paper crown tipped sideways. Dad is in the chair beside him, cutting a piece of cake.",
        "You zoom in. Alice’s place card is still in front of him.",
      ],
    },
    {
      id: "coffee-soup", chapter: "dinner", ending: "alice-soup",
      body: [
        "You return for dinner. Alice reads her card to Grandpa, then makes him lean down so she can put his paper crown on.",
        "While Alice finds a third bowl, you hear Grandpa on the phone in the kitchen. Dad had agreed to bring her, but he hasn’t come inside.",
        { speaker: "Grandpa", line: "I’ve got enough soup for you too, if you want some." },
        "Grandpa comes back with the butter. Dad will pick Alice up after dinner. Grandpa sets the fourth bowl back in the cupboard and asks Alice if she still likes her toast cut into triangles.",
        { speaker: "Alice", line: "Will you come to my birthday too?" },
        { speaker: "Grandpa", line: "You tell me where and when." },
        "Later, you open Nora’s thread. You type one sentence and send it before you can talk yourself out of it.",
        { speaker: "You · text", line: "I wish I’d seen you this morning." },
      ],
    },
    {
      id: "coffee-doorstep", chapter: "dinner", ending: "alice-doorstep",
      body: [
        "You say you should get going. Alice asks you to wait on the step while Grandpa opens the card.",
        { speaker: "Alice", line: "Happy birthday, Grandpa." },
        { speaker: "Grandpa", line: "Say that again. I like hearing it." },
        "She does. Dad honks once from the curb. Alice waves to you, then asks Grandpa if she can leave the card on the mantel.",
        "At dinner, you remember the crooked bird feeder when you reach for your phone. You open Nora’s thread and type, “I wish I’d seen you this morning.” You leave it in the draft.",
      ],
    },
    {
      id: "coffee-shop", chapter: "shop", place: "Outside the café, then the train", checkpoint: true, meet: "rose",
      body: [
        "You leave for work. Through the café window, you see Nora move the untouched cup away from the edge of the table. A girl in a yellow backpack is talking to the baker. You keep walking, still looking back, and almost bump into a woman coming out with a cardboard storefront.",
        "You catch the door before it knocks against the model.",
        { speaker: "Rose", line: "Thanks. The front window comes off if you look at it wrong." },
        { speaker: "You", line: "Is that the empty shop next door?" },
        { speaker: "Rose", line: "That’s the idea. You’d be surprised how many people have a broken lamp they’re keeping just in case." },
        "You walk to the station together. On the platform, Rose sets the model on a bench and shows you where the repair benches would go.",
        { speaker: "Rose", line: "The owner wants a budget and some idea of who’d come. I can fix what they bring in. I could use help getting the doors open." },
        "Making plans like that is part of your job. You ask when she needs an answer.",
      ],
      choices: [
        { id: "idea", label: "Help Rose write a proposal over lunch", to: "coffee-proposal" },
        { id: "visit", label: "Help Rose arrange a trial Saturday at the café", to: "coffee-trial" },
        { id: "call", label: "Give Rose your number, then call Nora before her train leaves", to: "coffee-last-call" },
      ],
    },
    {
      id: "coffee-proposal", chapter: "workshop", place: "The empty storefront", time: "6:10 PM", checkpoint: true,
      body: [
        "Over lunch, you and Rose work out what she can borrow, how many repairs two people could handle, and what a month would cost. You suggest an online signup. Rose tells you about a man who’s twice brought a broken radio into the café asking if anyone can fix it.",
        { speaker: "Rose", line: "He’ll see a sign in the window. Put that in the plan." },
        "After work, the owner reads the proposal and offers Rose the shop for a month. Next door, you notice an empty cup sleeve with your name on it. You think of Nora sliding the cup away from the edge of the table.",
        "Rose spreads the schedule out beside it.",
        { speaker: "Rose", line: "I’ll run the repairs. Would you take the front table? The bookings, the supplies, all of that. For four Saturdays." },
      ],
      choices: [
        { id: "commit", label: "Take charge of the front table for four Saturdays", to: "coffee-saturdays" },
        { id: "handover", label: "Give Rose the plan and let her take it from here", to: "coffee-key" },
      ],
    },
    {
      id: "coffee-trial", chapter: "workshop", place: "The café", time: "6:10 PM", checkpoint: true,
      body: [
        "At lunch, you ask the café owner about borrowing the back table for a Saturday. He agrees if you keep the aisle clear. Rose measures the table with a tape she pulls from her coat. You draw six spaces on a signup sheet.",
        "By the time you’re back after work, four spaces are filled. There’s a tiny candle Alice drew on the chalkboard. Beside the till is the sleeve from the coffee Nora bought you. You had meant to stop for just a minute.",
        "Rose is writing down what everyone plans to bring. She’s already asked the shop owner to come by and see how it goes.",
        { speaker: "Rose", line: "I could use another pair of hands on Saturday. Would you like to come?" },
      ],
      choices: [
        { id: "commit", label: "Help Rose this Saturday", to: "coffee-radio" },
        { id: "handover", label: "Leave the Saturday session to Rose", to: "coffee-window" },
      ],
    },
    {
      id: "coffee-saturdays", chapter: "dinner", ending: "saturdays",
      body: [
        "You put your name down for all four Saturdays. That evening, you call the people on the list, check what they’re bringing, and make sure Rose has the parts she needs. Before bed, you set your own broken lamp by the door.",
        "On opening morning, the man with the radio is waiting outside. By noon you’ve found room for a walk-in with a wobbly chair and moved the repair list around so nobody has to come back next week.",
        "On the second Saturday, after you finally return her call, Nora sends you a photograph of the view from her apartment. She asks if you’re free next weekend. You’re standing behind the repair desk, with two more Saturdays marked in your calendar. You tell her you can’t make that weekend.",
        "On the fourth Saturday, the owner comes in with an offer for another month. Rose reads it, then slides it over to you.",
        { speaker: "Rose", line: "Shall we put next month’s dates in the window?" },
        "After the last repair, Rose pulls up a stool and hands you a screwdriver. You open your lamp together. When it comes on, you can see next month’s signup sheet through the glass from where you’re sitting.",
      ],
    },
    {
      id: "coffee-key", chapter: "dinner", ending: "key",
      body: [
        "You give Rose the plan and walk her through the costs and bookings. You tell her you can help set up the room, but you can’t take on the Saturdays.",
        "Rose calls a friend she used to work with. When you come by to help set up, the two of them are arguing happily about where to put the big table.",
        "On opening morning, Rose sends you a photo of the real shop window. Their names are at the bottom of a handwritten sign, taped in the exact spot Rose marked on the cardboard model. Through the glass, you can see the man with the radio taking off his coat.",
        "You look up from the picture. You’re on a train, travelling to see Nora. When you called her that evening, she agreed to meet you for coffee. The seat beside you is empty. You wonder what she’ll say.",
      ],
    },
    {
      id: "coffee-radio", chapter: "dinner", ending: "rose-radio",
      body: [
        "You come in on Saturday to help with the signups and move chairs out of the aisle. The man with the radio sits down at the back table. While Rose works, she asks you to listen for a crackle from the speaker.",
        "The weather report comes through halfway through a sentence. The man turns it up before remembering where he is. At the counter, the shop owner turns around.",
        "When the last person leaves, he asks Rose if she’d like to see the empty shop. She goes with him and comes back with a date for her first session there. You help stack the café chairs while she calls the man with the radio to tell him where to find her next time.",
      ],
    },
    {
      id: "coffee-window", chapter: "dinner", ending: "rose-window",
      body: [
        "You leave the signup sheet with Rose. She calls a friend to greet people and asks the café owner to keep the sign in the window.",
        "On Saturday you pass the café. At the back table, the man with the radio is trying a screwdriver while Rose points to something inside. A fifth name has been squeezed onto the sheet.",
        "A week later, there’s a fresh signup sheet in the window. The café has given Rose the back table on the first Saturday of every month. She catches you reading it and waves. Someone has already claimed the first slot.",
      ],
    },
    {
      id: "coffee-interruption", chapter: "cafe", place: "The café", time: "7:20 AM", checkpoint: true, meet: "alice",
      body: [
        "Alice shows you the cancelled bus on the notice by the door. Nora looks at the clock, then the birthday card Alice is holding.",
        { speaker: "Nora", line: "My train's at eight. If we help her get through to someone, we won't have long." },
        "The café owner offers the shop phone. You can use it to call Nora’s lost phone or help Alice reach Grandpa.",
      ],
      choices: [
        { id: "nora", label: "Recover Nora’s phone first", to: "coffee-station" },
        { id: "alice", label: "Help Alice arrange a birthday surprise", to: "coffee-together" },
      ],
    },
    {
      id: "coffee-together", chapter: "birthday", place: "The café", checkpoint: true,
      body: [
        "Alice calls Grandpa and invites him to the café at six. Nora borrows your phone to reach the cab driver. While they wait, Rose, who had been at the next table, returns to retrieve the scarf she left on the chair.",
        "Alice asks if she can borrow the back table for the cake. Rose was going to ask for the same table to show her repair workshop model. Together they agree to share it, with the model put away before dinner.",
        "By the time the cab arrives, Nora has fifteen minutes to get to her train. She checks her ticket and looks at you.",
        { speaker: "Nora", line: "I can make it if I leave now. Want to walk with me?" },
      ],
      choices: [
        { id: "station", label: "Ask Nora to take the later train so you can talk", to: "coffee-next-train" },
        { id: "table", label: "Stay and help set up the birthday table", to: "coffee-shared-table" },
      ],
    },
    {
      id: "coffee-next-train", chapter: "station", ending: "last-train",
      body: [
        "At the station, Nora looks at the departure board, then at you. After a moment she steps away from the train and checks the next service.",
        { speaker: "Nora", line: "There's another at nine. I can change the ticket, but I'll miss the person meeting me at the other end." },
        "She sends a message, buys a new ticket, and sits on the bench. You buy two coffees at the kiosk.",
        { speaker: "You", line: "Can we talk about September?" },
        "For forty minutes you do. You don't settle everything. Before boarding, she writes her new address on the back of your receipt and asks you to call her on Sunday.",
        "That evening you walk past the café. The back table is occupied, and the two cups from this morning are gone. You keep walking, folding the receipt into your pocket.",
      ],
    },
    {
      id: "coffee-shared-table", chapter: "dinner", ending: "shared-table",
      body: [
        "You help Alice and Rose move the back table. Nora gives you a quick hug and catches her train. Her cup is still warm when you return to the window.",
        "At six, Grandpa opens his card. Alice's dad arrives to collect her, and Rose is packing away the cardboard storefront. Alice asks them both to stay. Five chairs crowd around the table.",
        "Grandpa mentions the radio he hasn't been able to fix. Rose writes the address of her first repair session on a paper napkin. Alice's dad says he can bring the radio next Saturday. Grandpa says he'll come too.",
        "Your phone lights up. Nora has sent a photograph of the passing countryside and a message: 'I'm glad I saw you.' You type a reply, then Alice slides a slice of cake toward you. You tell Nora you'll call tomorrow.",
      ],
    },
    {
      id: "coffee-card-later", chapter: "dinner", ending: "closed-door",
      body: [
        "You make it to work on time. Your presentation goes well. When somebody asks what you're doing after work, you say you haven't decided.",
        "On your way home, you stop at the café. The baker hands you the birthday card Alice left behind.",
        { speaker: "Café owner", line: "Her dad picked her up. She asked me to keep this in case her grandpa came in." },
        "The baker says Grandpa never came in. Alice had left before he could help her call. You can still see the paper crown through the gap in the envelope.",
        "You ask the baker to keep it safe until Alice returns. You call Nora from the pavement. This time, you leave a message.",
      ],
    },
    {
      id: "coffee-last-call", chapter: "shop", place: "The train platform", checkpoint: true,
      body: [
        "Rose takes your number and boards the train. You step aside and call Nora. It goes to voicemail, then she rings back.",
        { speaker: "Nora", line: "I'm at the station now. I was starting to think you didn't want to see me." },
        "You have time to catch your train or take the footbridge to hers. Rose waves through the window, the cardboard model on her knees.",
      ],
      choices: [
        { id: "station", label: "Cross the footbridge and find Nora", to: "coffee-phone-platform" },
        { id: "work", label: "Tell Nora you'll call tonight, then board", to: "coffee-proposal" },
      ],
    },
    {
      id: "coffee-phone-platform", chapter: "station", place: "Platform 2",
      body: [
        "Nora sees you coming over the footbridge and sets her suitcase down. She looks relieved. Your train leaves on the other platform.",
        { speaker: "Nora", line: "You came. I didn't think you would." },
        "There is no time for the conversation she wanted over coffee. She holds her ticket between her fingers.",
        { speaker: "You", line: "I wish I'd called sooner." },
        "The conductor opens the doors. You can ask her to wait for the next train or let her go.",
      ],
      choices: [
        { id: "wait", label: "Ask her to stay for another coffee", to: "coffee-next-train" },
        { id: "goodbye", label: "Wish her a safe journey", to: "coffee-phone-goodbye" },
      ],
    },
    {
      id: "coffee-phone-goodbye", chapter: "dinner", ending: "phone-goodbye",
      body: [
        "Nora hugs you before boarding. She asks you to call sometime, then disappears behind the closing doors. You stand on the platform until her train is out of sight.",
        "At lunch, Rose texts you a photograph of the storefront model. She has found someone else to help with the proposal. You wish her luck.",
        "That evening, you take out the cup sleeve the café owner saved for you and finally make the call.",
      ],
    },
  ],
};
