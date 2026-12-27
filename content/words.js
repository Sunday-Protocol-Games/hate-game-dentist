// Copyright 2027 Sunday Protocol Games. All rights reserved: see LICENSE.md.

// Everything that anybody says, apart from the floors themselves, which are in content/levels/.

/** What an angel says when it notices him. */
export const heckles = {
  auditor: [
    'AUDITOR: DO YOU HAVE A MOMENT?',
    'AUDITOR: IS THERE A RECEIPT FOR THAT?',
    'AUDITOR: WE HAVE SOME QUESTIONS ABOUT 2011.',
    'AUDITOR: THIS WILL ONLY TAKE AN HOUR.',
    'AUDITOR: SIR. SIR. SIR.',
  ],
  intern: [
    'INTERN: HI! QUICK QUESTION!',
    'INTERN: ARE YOU MY MENTOR?',
    'INTERN: I MADE A SPREADSHEET OF YOU!',
    'INTERN: IS THIS A GOOD TIME?',
  ],
  consultant: [
    'CONSULTANT: LET US TAKE THIS OFFLINE.',
    'CONSULTANT: I AM JUST THINKING OUT LOUD.',
    'CONSULTANT: WHAT DOES GOOD LOOK LIKE?',
  ],
  compliance: [
    'COMPLIANCE: YOU ARE NOT WEARING A LANYARD.',
    'COMPLIANCE: STAY WHERE YOU ARE. SIGN HERE.',
    'COMPLIANCE: THERE WAS A TRAINING ON THIS.',
  ],
  supervisor: ['THE SUPERVISOR: I UNDERSTAND THAT YOU ARE FRUSTRATED.'],
  reorganization: ['THE REORGANIZATION: NOTHING IS GOING TO CHANGE FOR YOU.'],
  archangel: ['THE ARCHANGEL OF ACCOUNTS: AND HOW WILL YOU BE PAYING?'],
};

/** What appears at the top of the screen when something happens. */
export const notices = {
  coffee: 'COFFEE. IT HAS BEEN HERE SINCE SIX.',
  donut: 'HALF A DONUT. SOMEBODY LEFT THE POLITE HALF.',
  drink: 'AN ENERGY DRINK. YOU CAN HEAR THE LIGHTS.',
  decaf: 'DECAF. IT LOOKED EXACTLY THE SAME.',
  staples: 'STAPLES.',
  staplesBox: 'A BOX OF STAPLES. SOMEBODY WILL MISS THIS.',
  formPad: 'FORM 27-B. EVERYBODY WHO SEES IT HAS TO FILL IT IN.',
  pen: 'A PEN THAT WORKS. THAT IS WORTH SOMETHING.',
  mug: "A MUG: WORLD'S MOST ADEQUATE BOSS.",
  star: 'A GOLD STAR. YOU EARNED IT. NOBODY SAW.',
  pink: 'THE PINK COPY. IT OPENS PINK DOORS.',
  yellow: 'THE YELLOW COPY. IT OPENS YELLOW DOORS.',
  blue: 'THE BLUE COPY. IT OPENS BLUE DOORS.',
  stapler: 'A STAPLER. IT IS RAPID, AND PERSONAL.',
  punch: 'A THREE-HOLE PUNCH. IT MAKES THREE POINTS AT ONCE.',
  blower: 'THE DRILL. IT IS A LEAF BLOWER WITH A STICKER.',

  pinkLocked: 'THIS DOOR NEEDS THE PINK COPY.',
  yellowLocked: 'THIS DOOR NEEDS THE YELLOW COPY.',
  blueLocked: 'THIS DOOR NEEDS THE BLUE COPY.',
  secret: 'THIS ROOM IS NOT ON THE PLAN.',
  notYet: 'THE LIFT IS WAITING FOR THE MEETING TO END.',
  circlingBack: 'CONSULTANT: JUST CIRCLING BACK ON THIS.',
  printer: 'IT IS OUT OF CYAN. THE PAGE IS BLACK AND WHITE.',

  inMeeting: 'SHE IS IN A MEETING. ASK FOR HER WITH THE BELL.',
  bellRung: 'YOU HAVE ASKED FOR THE SUPERVISOR. SHE IS COMING OUT.',
  backInMeeting: 'SHE HAS GONE BACK INTO HER MEETING. RING AGAIN.',
  supervisorDenied: 'THE SUPERVISOR HAS A SUPERVISOR. SHE HAS GONE TO FIND HIM.',
  reorganized1: 'IT HAS REORGANIZED. IT IS NOW A MATRIX.',
  reorganized2: 'IT HAS REORGANIZED. IT IS NOW LEAN.',
  reorganized3: 'IT HAS REORGANIZED BACK TO HOW IT WAS.',
  reorganizationDenied: 'THE REORGANIZATION HAS BEEN PAUSED, PENDING A REORGANIZATION.',
  exactChange: 'EXACT AMOUNT ONLY. PAY AT THE FIVE WINDOWS.',
  paid1: 'ONE PAYMENT TAKEN. FOUR WINDOWS LEFT.',
  paid2: 'TWO PAYMENTS TAKEN. THREE WINDOWS LEFT.',
  paid3: 'THREE PAYMENTS TAKEN. TWO WINDOWS LEFT.',
  paid4: 'FOUR PAYMENTS TAKEN. ONE WINDOW LEFT.',
  paidInFull: 'THE COPAY, FOURTEEN DOLLARS, PAID IN FULL. HE HAS NO MORE EXCUSES.',
  halfPaid: 'THE ARCHANGEL: THERE IS ALSO A CONVENIENCE FEE.',
  archangelDenied: "THE CLAIM IS DENIED. HUMANITY IS NOBODY'S DEPENDENT.",
};

export const counterLines = ['CLERK: I CAN HELP WHOEVER IS NEXT. NOT YOU.'];

// The game was called Fourteen Dollars until its publisher bought a license to a movie. What shows through is
// on purpose: `was` is under the paint on the title screen, and the cheat FOURTEEN brings it back.
export const title = {
  name: ['MAXIMUM', 'DENTIST'],
  was: ['FOURTEEN', 'DOLLARS'],
  sticker: ['NOW BASED ON', 'THE MOVIE'],
  kind: 'A HUMANS & TAX EVASION ADVENTURE',
  menu: ['OPEN WIDE', "THE CREW'S MENU", 'HOW TO DO THIS'],
  small: ['*THERE IS NO DENTIST IN THIS GAME.', 'THE LICENSE CAME ON FRIDAY. THE GAME WAS DONE.'],
  wasPlay: 'PAY THE BILL',
  wasSmall: [
    '*MALEBOLGE BRANDS, INC. DID NOT HIRE THIS MAN.',
    'HE IS IN THE BUILDING. WE HAVE CALLED SOMEBODY.',
  ],
};

export const howTo = [
  ['ARROWS OR W A S D', 'WALK AND TURN'],
  ['SPACE, OR CLICK', 'USE THE TOOL'],
  ['E OR ENTER', 'OPEN, PULL, RING'],
  ['1 TO 5, OR Q', 'CHANGE THE TOOL'],
  ['M', 'THE FLOOR PLAN'],
  ['CLICK THE GLASS', 'TURN WITH THE MOUSE'],
  ['ESCAPE', 'THE MENU'],
];
export const howToMore = [
  'CAFFEINE IS ALL THAT KEEPS YOU GOING.',
  'COFFEE IS GOOD. DECAF IS NOT.',
  'NOBODY IS HURT. THEY GO UP TO APPEAL.',
  'IF A PICTURE HANGS CROOKED, OPEN IT.',
  'ON A PHONE, TAP THE GLASS FOR THE PLAN.',
];

export const skills = {
  question: 'HOW MUCH HELP DO YOU EXPECT?',
  names: ["I'M JUST LOOKING", 'I HAVE AN APPOINTMENT', 'GET ME THE MANAGER'],
  notes: ['ANGELS ARE BRIEF, AND FEW', 'ANGELS DO THEIR JOBS', 'YOU HAVE ASKED FOR THIS'],
};

export const trainer = {
  name: "LEGION'S MENU",
  options: ['UNLIMITED CAFFEINE', 'UNLIMITED STAPLES', 'EVERY DOOR OPENS', 'START ON FLOOR'],
  back: 'BACK',
};

/** The menu that opens over the game. Each line is what it says, and what is said under it. */
export const menu = {
  name: 'PLEASE HOLD',
  options: {
    resume: ['BACK IN LINE', 'NOBODY TOOK YOUR PLACE. NOBODY WANTED IT.'],
    startOver: ['START THIS FLOOR AGAIN', 'WITH WHATEVER YOU BROUGHT TO IT.'],
    readHelp: ['HOW TO DO THIS', 'THERE WAS A LEAFLET.'],
    goHome: ['LEAVE THE BUILDING', 'IT DOES NOT SAVE. LEGION CAN GET YOU BACK IN.'],
  },
  kept: 'YOUR FOURTEEN DOLLARS ARE STILL IN YOUR HAND.',
};

/** What the machine says while it starts up. None of it is a real product, and one line is different each time. */
export const startup = {
  maker: 'GOOD WITH COMPUTERS. A MINE COMPANY. 1993',
  memory: 'K OF MEMORY. YOU WILL NOT NEED ALL OF IT.',
  lines: [
    'DRIVE A: PLEASE INSERT DRIVE A.',
    'DRIVE C: FOUND. IT WAS UNDER DRIVE B.',
    'HIMOM.SYS     LOADED. SHE SAYS YOU NEVER CALL.',
    'PATIENCE.SYS  5.00 FOUND, 4.75 USABLE.',
    'SNAIL.COM     RESIDENT. IT DOES NOT SAY WHERE.',
    'MOUSE         NOT FOUND. IT WAS HERE A MOMENT AGO.',
    "DO YOU HAVE A SOUND CARD? (Y/N) Y. WE'LL SEE.",
    'MOLAR.DRV     LOADED. THE LICENSE REQUIRES IT.',
    'RENAMING DOLLARS.EXE TO DENTIST.EXE ... MOSTLY.',
  ],
  hints: [
    'HINT: IF A PICTURE HANGS CROOKED, OPEN IT.',
    'HINT: DECAF DOES NOTHING. IT NEVER HAS.',
    'HINT: THE SUPERVISOR IS IN A MEETING. RING THE BELL.',
    'HINT: SAVE EVERY FORM 27-B FOR SOMEBODY IMPORTANT.',
    'HINT: ABOVE 100 CAFFEINE YOU RUN, AND YOU SHAKE.',
  ],
  prompt: 'H:\\>',
  skip: 'SPACE OR A TAP SKIPS THIS',
  name: 'DENTIST',
  oldName: 'DOLLARS', // it still runs
  answers: {
    HELP: 'THERE IS A DESK FOR THAT. IT IS NOT OPEN YET.',
    DIR: 'DENTIST.EXE  DOLLARS.EXE  TAXES.93  SORRY.TXT',
    MOM: 'SHE SAYS TO TAKE A COAT.',
    SNAIL: 'IT HEARD YOU. GIVE IT TIME.',
    FLOSS: 'THANK YOU. YOU ARE EARLY.',
    EXIT: 'THIS IS THE OUTSIDE. YOU WERE NEVER IN.',
  },
  unknown: 'WE DO NOT KNOW THAT WORD. TRY HELP.',
};

/** The pirates. They are demons, and they are very proud. */
export const crew = {
  name: 'LEGION',
  boast: 'WE ARE MANY, AND WE SHARE ONE PHONE LINE',
  cracked: 'CRACKED BY 6,000 OF US, DECEMBER 25, 1993',
  plain: [
    'REALLY: THIS GAME IS OURS, AND IT IS FREE.',
    'NOBODY STOLE IT. PLAY AS MUCH AS YOU LIKE.',
  ],
  scroll:
    '    LEGION PRESENTS ... MAXIMUM DENTIST ... WE CRACKED IT LAST WEEK, WHEN IT WAS CALLED FOURTEEN DOLLARS ... THEY RENAMED IT, SO WE HAD TO DO IT AGAIN ... THE FULL VERSION ... ALL THREE EPISODES ... THE SHAREWARE ONE STOPS WHEN HE GETS TO THE WINDOW, WHICH WE THOUGHT WAS THE ENDING ...' +
    '   THE COPY PROTECTION ASKED FOR THE THIRD WORD ON PAGE NINE OF THE MANUAL. THE WORD WAS "PLEASE". WE HAVE NEVER BEEN SO MOVED ...' +
    '   GREETINGS TO: BRENDA IN MEDIAN ... EVERYBODY IN DITCH FOUR ... THE SNAIL ... WHOEVER KEEPS PICKING UP THE EXTENSION ...' +
    '   NO GREETINGS TO: THE CHOIR. YOU KNOW WHAT YOU DID ...' +
    '   IF YOU LIKE THIS GAME, BUY IT. WE DID. THEN WE CRACKED IT. IT SEEMED POLITE ...' +
    '   MOTHER, IF YOU ARE READING THIS, WE ARE EATING WELL ...        ',
};

/** The shareware's nagging, which the crew never quite got out. */
export const nags = [
  ['UNREGISTERED COPY.', 'PLEASE FEEL BAD.'],
  ['TO REGISTER, SEND FOURTEEN DOLLARS.', 'TO WHOM, WE CANNOT SAY.'],
  ['REGISTER NOW FOR A MANUAL, A MAP', 'AND A CLEAR CONSCIENCE.'],
  ['THIS REMINDER HAS BEEN CRACKED.', 'PLEASE IGNORE THE REST OF THIS REM'],
  ['THANK YOU FOR TRYING SHAREWARE.', 'HOW LONG HAVE YOU BEEN TRYING?'],
  ['THIS IS THE END OF THE FREE VERSION.', 'PLEASE STOP. YOU ARE NOT STOPPING.'],
  ['IF YOU HAVE THIS UNDER ITS OLD NAME,', 'YOU NOW HAVE TWO. THEY ARE THE SAME.'],
  ['YOUR TRIAL PERIOD HAS ENDED.', "SO HAS EVERYBODY ELSE'S."],
];

export const tally = {
  name: 'FLOOR COMPLETE',
  rows: ['TIME', 'PAR', 'ANGELS DENIED', 'ROOMS NOT ON THE PLAN', 'SUPPLIES RECOVERED'],
  score: 'BILLABLE',
  underPar: 'UNDER PAR. NOBODY WILL BELIEVE THE TIMESHEET.',
  perfect: 'EVERYTHING ON THE FORM IS FILLED IN. WE WEPT.',
  helped: 'YOU HAD HELP. IT IS NOTED.',
  next: 'PRESS THE RED BUTTON',
};

export const asleep = {
  name: 'YOU ARE ASLEEP',
  lines: [
    'SOMEBODY HAS PUT A BLANKET OVER YOU.',
    'NOBODY WILL ADMIT TO THE BLANKET.',
    'YOU STILL OWE THE COPAY.',
  ],
  again: 'WAKE UP',
};

/** The buttons, in the arcade and on the page. */
export const buttons = {
  accept: 'OK',
  back: 'Back',
  again: 'Wake up',
  next: 'Next tool',
  tools: { stamp: 'Stamp', stapler: 'Staple', punch: 'Punch', blower: 'Blow', form: 'File it' },
  uses: { door: 'Open', exit: 'The lift', secretExit: 'The lift', bell: 'Ring' },
};
