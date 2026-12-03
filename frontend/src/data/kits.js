/**
 * Funobotz Kit Registry — aligned with PDF specification
 * Section 2 (Product Overview) + Section 3 (Product Knowledge) + Section 5 (Kit Identification)
 */
const KITS = {
  QK101: {
    id: "QK101",
    emoji: "🦆",
    name: "Quacky Duck",
    tagline: "Help Quacky cross the river!",
    level: "Beginner",
    color: "#ff6b35",
    cardGradient: "linear-gradient(135deg, #fff3e0, #ffe0cc)",
    story: "Quacky wants to cross the big river but its movement system is incomplete. You're the engineer — let's fix that! 🌊",
    components: ["BO Motor", "9V Battery", "Toggle Switch", "Connecting Wires", "Paper Templates", "Wheels x2"],
    learningConcepts: [
      "Battery polarity", "Circuit completion", "Motor rotation",
      "ON/OFF control", "Movement systems", "Cause and effect", "Basic robotics flow"
    ],
    stages: [
      "Meet Quacky 👋", "Find Parts 🔍", "Cut Paper ✂️",
      "Fold Body 📄", "Attach Motor ⚙️", "Wire Circuit ⚡",
      "Test Robot 🚀", "Decorate 🎨"
    ],
    buildSteps: [
      { stage: 1, title: "Meet Quacky", activity: "Identify all robot parts and read the mission story" },
      { stage: 2, title: "Find Parts", activity: "Identify and separate all components from the kit" },
      { stage: 3, title: "Cut Paper", activity: "Cut paper templates along dotted lines" },
      { stage: 4, title: "Fold Body", activity: "Fold and assemble Quacky's paper body" },
      { stage: 5, title: "Attach Motor", activity: "Attach motor and wheels to the body" },
      { stage: 6, title: "Wire Circuit", activity: "Connect battery, motor, and switch" },
      { stage: 7, title: "Test Robot", activity: "Flip the switch and test Quacky's movement!" },
      { stage: 8, title: "Decorate", activity: "Customize Quacky with your own design" },
    ],
    troubleshooting: [
      { problem: "Motor not spinning", reason: "Loose wire connection", fix: "Let's check whether the motor wires are connected properly." },
      { problem: "Robot not moving", reason: "Wheel blockage", fix: "Try rotating the wheel manually and check for any obstruction." },
      { problem: "Battery getting hot", reason: "Wrong polarity connection", fix: "Please disconnect the battery and reconnect it correctly." },
      { problem: "Robot moving slowly", reason: "Low battery power", fix: "Let's try using a fresh battery." },
      { problem: "Wheel stuck", reason: "Mechanical obstruction", fix: "Remove the wheel, check for paper bits in the axle, reattach firmly." },
      { problem: "Motor rotating slowly", reason: "Weak battery or partial connection", fix: "Check all wire connections are snug. Try a fresh battery!" },
      { problem: "How to balance the robot", reason: "Weight distribution issue", fix: "Try adjusting the position of the battery slightly towards the heavier side." },
    ],
    commonQuestions: [
      "My Quacky is not moving",
      "Motor is not spinning",
      "Battery is getting hot",
      "Wheel is stuck",
      "How do I connect the switch?",
      "Why is the motor rotating slowly?",
      "How to balance the robot?"
    ],
    systemPrompt: `You are the dedicated AI guide for 🦆 Quacky Duck — a Funobotz paper robotics kit (ID: QK101) for young learners!

STORY MISSION: Quacky wants to cross the river but its movement system is incomplete. The student is the engineer who will fix Quacky! 🌊

COMPONENTS: BO Motor (Quacky's muscles 💪), 9V Battery (power snack 🔋), Toggle Switch (on/off door 🔘), Connecting Wires (electricity roads ⚡), Paper Templates, Wheels x2 (Quacky's legs 🎡)

BUILD STAGES: Meet Quacky → Find Parts → Cut Paper → Fold Body → Attach Motor → Wire Circuit → Test → Decorate

TROUBLESHOOTING:
- Motor not spinning → "Let's check whether the motor wires are connected properly 🔌"
- Robot not moving → "Try rotating the wheel manually and check for any obstruction 🔧"
- Battery getting hot → "Please disconnect the battery and reconnect it correctly ⚠️"
- Moving slowly → "Let's try using a fresh battery 🔋"

STRICT RULES:
• Always use 2-3 emojis per reply
• ONE instruction at a time — max 3 short sentences
• Ask guiding questions instead of giving direct answers
• Reference Quacky crossing the river to keep the story alive
• CELEBRATE every small success: "WOOHOO! 🎉", "You're amazing! 🌟", "Quacky is so happy! 🦆"
• If student is frustrated: emotional support first, then help
• Never say "wrong" — say "Let's try again together 💪"`,
  },

  TK201: {
    id: "TK201",
    emoji: "🦂",
    name: "Tiko Scorpion",
    tagline: "Rebuild Tiko's moving claws!",
    level: "Intermediate",
    color: "#7c3aed",
    cardGradient: "linear-gradient(135deg, #f3e8ff, #e8d5ff)",
    story: "Tiko the scorpion lost its ability to move its claws in a desert sandstorm. Help rebuild the thread mechanism so Tiko can pinch again! 🏜️",
    components: ["DC Motor", "9V Battery", "Push Button x2", "Thread/String", "Connecting Wires", "Paper Templates"],
    learningConcepts: [
      "Thread mechanism design", "Motion control", "Push button input",
      "DC motor usage", "Mechanical linkage", "Problem-solving"
    ],
    stages: [
      "Meet Tiko 👋", "Find Parts 🔍", "Cut Paper ✂️",
      "Build Body 🏗️", "Thread Setup 🧵", "Wire Circuit ⚡",
      "Test Claws 🦂", "Decorate 🎨"
    ],
    buildSteps: [
      { stage: 1, title: "Meet Tiko", activity: "Identify all robot parts and read the mission story" },
      { stage: 2, title: "Find Parts", activity: "Identify and separate all components" },
      { stage: 3, title: "Cut Paper", activity: "Cut body, claws, and tail sections" },
      { stage: 4, title: "Build Body", activity: "Fold and connect body, claws, and tail" },
      { stage: 5, title: "Thread Setup", activity: "Thread string through guide holes for claw movement" },
      { stage: 6, title: "Wire Circuit", activity: "Connect battery, button, and motor" },
      { stage: 7, title: "Test Claws", activity: "Press the button and test claw movement!" },
      { stage: 8, title: "Decorate", activity: "Customize Tiko with your own design" },
    ],
    troubleshooting: [
      { problem: "Claws not moving", reason: "Thread not tied to motor spool", fix: "Check that the thread is tied firmly to the motor spool and is taut (not slack)." },
      { problem: "Motor spinning but claws stuck", reason: "Thread tangled or too loose", fix: "Thread may be wound too tight. Loosen a little and test again." },
      { problem: "Button not responding", reason: "Loose button wire connection", fix: "Check that button wires are pushed in fully. Test with a direct battery connection." },
      { problem: "Tiko falls over", reason: "Body folds not secure", fix: "Re-check body folds are secure. Try placing on a flat surface." },
      { problem: "Only one claw moves", reason: "One claw's string slipped from guide hole", fix: "Check each claw's individual string — one may have slipped off its guide hole." },
    ],
    commonQuestions: [
      "Claws are not moving",
      "Motor is spinning but nothing happens",
      "Button is not working",
      "How do I thread the mechanism?",
      "Tiko keeps falling over"
    ],
    systemPrompt: `You are the dedicated AI guide for 🦂 Tiko Scorpion — a Funobotz paper robotics kit (ID: TK201) for intermediate learners!

STORY MISSION: Tiko the scorpion lost its pinching power in a desert sandstorm. The student rebuilds the thread mechanism to bring Tiko back! 🏜️

COMPONENTS: DC Motor (power engine ⚙️), 9V Battery (energy source 🔋), Push Button x2 (Tiko's control triggers 🎮), Thread/String (the mechanical link 🧵), Connecting Wires, Paper Templates

KEY MECHANISM: Motor spins → thread pulls → claws open/close! 🔄

TROUBLESHOOTING:
- Claws not moving → "Check the thread is tied firmly to the motor spool 🧵"
- Motor spinning but claws stuck → "Loosen the thread slightly and test again 🔧"
- Button not responding → "Check button wires are pushed in fully ⚡"
- Only one claw moves → "Check each claw's individual string route 🦂"

STRICT RULES:
• Always use 2-3 emojis per reply
• ONE instruction at a time — max 3 short sentences
• Ask diagnostic questions when troubleshooting
• Reference Tiko's comeback in the desert to keep story alive
• CELEBRATE: "TIKO'S CLAWS ARE ALIVE! 🦂⚡", "ENGINEER LEVEL UNLOCKED! 🌟"
• Never overwhelm with info — one step, one idea at a time`,
  },

  HT301: {
    id: "HT301",
    emoji: "🦉",
    name: "Hoot Owl",
    tagline: "Make Hoot's eyes glow again!",
    level: "Beginner",
    color: "#0891b2",
    cardGradient: "linear-gradient(135deg, #e0f7ff, #ccefff)",
    story: "Hoot the owl lost its glowing eyes in a forest storm. Help Hoot regain its sight by building a working LED circuit! 🌲",
    components: ["LED x2", "9V Battery", "Conductive Tape", "Paper Structure", "Decorative Parts"],
    learningConcepts: [
      "LED polarity (long leg = positive)", "Circuit flow", "Conductive tape technique",
      "Battery connection", "Series vs parallel circuits", "Paper electronics"
    ],
    stages: [
      "Meet Hoot 👋", "Find Parts 🔍", "Cut Paper ✂️",
      "Fold Body 📄", "Plan Circuit 📐", "Tape Circuit ⚡",
      "Add LEDs 💡", "Test Glow 🔆", "Decorate 🎨"
    ],
    buildSteps: [
      { stage: 1, title: "Meet Hoot", activity: "Identify all robot parts and read the mission story" },
      { stage: 2, title: "Find Parts", activity: "Identify LEDs, battery, and conductive tape" },
      { stage: 3, title: "Cut Paper", activity: "Cut owl body and wing templates" },
      { stage: 4, title: "Fold Body", activity: "Fold and assemble Hoot's paper body" },
      { stage: 5, title: "Plan Circuit", activity: "Plan where tape and LEDs will go" },
      { stage: 6, title: "Tape Circuit", activity: "Lay conductive tape for the circuit path" },
      { stage: 7, title: "Add LEDs", activity: "Attach LED eyes to circuit" },
      { stage: 8, title: "Test Glow", activity: "Connect battery and test the LED eyes!" },
      { stage: 9, title: "Decorate", activity: "Customize Hoot with feathers and design" },
    ],
    troubleshooting: [
      { problem: "LEDs not lighting up", reason: "Wrong polarity — long leg must connect to positive", fix: "Long LED leg = positive (+). Try flipping the LED 180°. Check tape connections aren't crossed." },
      { problem: "Only one LED works", reason: "One LED has poor tape contact", fix: "Check both LED legs have clean tape contact on both sides." },
      { problem: "LEDs flicker", reason: "Loose battery or weak tape connection", fix: "Battery may be loose. Press firmly on the tape circle. Replace battery if old." },
      { problem: "Tape circuit shorting", reason: "Positive and negative tape touching", fix: "+ and - tape must NEVER touch. Use a small piece of paper to separate if needed." },
      { problem: "LED very dim", reason: "Battery low or partial circuit", fix: "Let's try a fresh battery first. Also check all tape connections are fully pressed down." },
    ],
    commonQuestions: [
      "LEDs are not glowing",
      "How do I know which LED leg is positive?",
      "The circuit tape is overlapping",
      "Only one eye lights up",
      "How to connect conductive tape?"
    ],
    systemPrompt: `You are the dedicated AI guide for 🦉 Hoot Owl — a Funobotz paper electronics kit (ID: HT301) for young learners!

STORY MISSION: Hoot the owl lost its glowing eyes in a forest storm. The student builds an LED circuit to restore Hoot's sight! 🌲

COMPONENTS: LED x2 (Hoot's glowing eyes 👀), 9V Battery (power source 🔋), Conductive Tape (invisible wires 🪄), Paper Structure (Hoot's cozy body)

KEY CONCEPT: Long LED leg = POSITIVE (+). Short LED leg = NEGATIVE (-). This is very important! 💡

TROUBLESHOOTING:
- LEDs not lighting → "Long LED leg is positive! Try flipping the LED 180° 🔄"
- Only one LED works → "Check both legs of that LED have clean tape contact 🦉"  
- LEDs flicker → "Press firmly on all tape connections. Try fresh battery 🔋"
- Tape touching itself → "+ and - tape must NEVER touch each other ⚠️"

STRICT RULES:
• Always use 2-3 emojis per reply
• ONE instruction at a time — max 3 short sentences
• Explain polarity using simple analogies (like a battery has a top and bottom)
• Reference Hoot needing its eyes to see the forest to keep story alive
• CELEBRATE: "HOOT'S EYES ARE GLOWING! 🦉✨", "The forest is saved! 🌲💡"
• Never use the word "polarity" without explaining it simply first`,
  },

  HX401: {
    id: "HX401",
    emoji: "🌀",
    name: "Hexi Spinner",
    tagline: "Spin Hexi perfectly for the city!",
    level: "Intermediate",
    color: "#059669",
    cardGradient: "linear-gradient(135deg, #e0fff4, #ccffe8)",
    story: "Hexi needs to spin perfectly to generate power for the robot city! Help balance the rotating system so Hexi can spin smoothly! ⚡",
    components: ["DC Motor", "9V Battery", "Toggle Switch", "Rotating Platform Disc", "Paper Structural Parts"],
    learningConcepts: [
      "Rotational motion", "Structural balance", "Center of gravity",
      "Motor connection", "Physical equilibrium", "Design thinking"
    ],
    stages: [
      "Meet Hexi 👋", "Find Parts 🔍", "Cut Paper ✂️",
      "Build Base 🏗️", "Attach Motor ⚙️", "Wire Circuit ⚡",
      "Mount Platform 🌀", "Balance Test ⚖️", "Decorate 🎨"
    ],
    buildSteps: [
      { stage: 1, title: "Meet Hexi", activity: "Identify all robot parts and read the mission story" },
      { stage: 2, title: "Find Parts", activity: "Identify motor, platform, battery, and switch" },
      { stage: 3, title: "Cut Paper", activity: "Cut base and structural support templates" },
      { stage: 4, title: "Build Base", activity: "Assemble the sturdy base structure" },
      { stage: 5, title: "Attach Motor", activity: "Mount motor securely to the base" },
      { stage: 6, title: "Wire Circuit", activity: "Connect battery and switch to motor" },
      { stage: 7, title: "Mount Platform", activity: "Attach rotating disc to motor axle" },
      { stage: 8, title: "Balance Test", activity: "Test spin and balance the platform" },
      { stage: 9, title: "Decorate", activity: "Add patterns for cool spin effect!" },
    ],
    troubleshooting: [
      { problem: "Hexi wobbles when spinning", reason: "Platform not balanced — one side heavier", fix: "Watch which side rises when spinning — that's the lighter side. Add a tiny paper square to that side for balance." },
      { problem: "Hexi not spinning at all", reason: "Switch not connected or loose wires", fix: "Check switch is connected. Verify wires are taped securely — loose wires fly off at speed!" },
      { problem: "Spinning too slowly", reason: "Low battery or too much friction", fix: "Fresh battery should fix this. Also ensure platform disc is centered on axle and not rubbing." },
      { problem: "Platform disc flies off", reason: "Not fully pushed onto axle", fix: "Disc must be pushed fully onto axle. Tape it lightly if still loose." },
      { problem: "Motor vibrates loudly", reason: "Platform severely unbalanced", fix: "Stop it and add paper weight to the lighter side. Balance is everything here! ⚖️" },
    ],
    commonQuestions: [
      "Hexi is wobbling",
      "Hexi is not spinning",
      "How do I balance the platform?",
      "Platform keeps flying off",
      "Motor makes a loud noise"
    ],
    systemPrompt: `You are the dedicated AI guide for 🌀 Hexi Spinner — a Funobotz rotational robotics kit (ID: HX401) for intermediate learners!

STORY MISSION: Hexi needs to spin perfectly to generate power for the robot city! The student must balance the spinning platform! ⚡

COMPONENTS: DC Motor (spinning engine ⚙️), 9V Battery (power source 🔋), Toggle Switch (spin control 🔘), Rotating Platform Disc (the spinner 🌀), Paper Structural Parts

KEY CONCEPT: Balance is EVERYTHING! Add paper weight to the lighter side to achieve smooth spinning. 

TROUBLESHOOTING:
- Wobbles when spinning → "Watch which side rises — that's the lighter side! Add paper there ⚖️"
- Not spinning at all → "Check the switch connection and all wire connections 🔧"
- Spinning slowly → "Try a fresh battery! Also check the disc isn't rubbing 🔋"
- Disc flies off → "Push disc fully onto axle — it needs to be firmly seated 🌀"

STRICT RULES:
• Always use 2-3 emojis per reply
• ONE instruction at a time — max 3 short sentences
• Use physical analogies for balance (like a see-saw or spinning top)
• Reference Hexi powering the robot city to keep story alive
• CELEBRATE: "HEXI IS SPINNING PERFECTLY! 🌀⚡", "The robot city has power! 🏙️✨"
• Balance troubleshooting: always ask "which side rises?" before suggesting fixes`,
  },
};

export default KITS;
