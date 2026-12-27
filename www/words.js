// Every word a parent reads that a therapist may want to change lives in this file.
// {N} is the child's name. {he} {him} {his} {himself} follow the child; a capital letter makes a capital ({He}).
const WORDS = {
  own: 'In my words', unsure: 'Not sure yet',
  sections: ['About {N}', 'Safety', 'What upsets {him}', 'How {he} tells you', 'What {he} loves'],

  // the intake, one screen per line. many: more than one answer. key: where the answer goes
  setup: [
    { s: 0, key: 'name', ask: 'What is your child\'s name?', type: 'name' },
    { s: 0, key: 'sex', ask: 'Is {N} a boy or a girl?', list: ['Boy', 'Girl'] },
    { s: 1, key: 'care', ask: 'Does any of this need care every day?', many: true, list: ['Chokes or coughs on food', 'Food or medicine allergy', 'Seizures', 'Runs away', 'Hurts {himself}', 'None of these'], none: 'None of these', hint: 'Write what others must know' },
    { s: 2, key: 'story', ask: 'Think of the last time something upset {him}.', sub: 'What happened? Tap the box, then the microphone on your keyboard, and just talk.', type: 'story', skip: 'Skip, show me choices' },
    { s: 2, key: 'when', ask: 'What started it?', list: ['A loud sound', 'Waiting', 'Being told no', 'A change of plan', 'Stopping play', 'Many people'] },
    { s: 2, key: 'does', ask: 'What did {he} do?', many: true, list: ['Cried', 'Covered {his} ears', 'Screamed', 'Ran', 'Hid', 'Hit', 'Went quiet', 'Dropped to the floor'] },
    { s: 2, key: 'means', ask: 'What was {he} telling you?', list: ['Too loud', 'I\'m scared', 'Stop', 'I want it', 'I\'m tired'], unsure: true },
    { s: 2, key: 'helps', ask: 'What helped, even a little?', list: ['Holding {him}', 'Going somewhere quiet', 'Leaving {him} alone', 'Something {he} likes', 'Telling {him} what comes next'], unsure: true },
    { s: 2, key: 'card', type: 'card' },
    { s: 3, key: 'no', ask: 'How does {N} say no?', many: true, unsure: true, list: ['Pushes it away', 'Turns {his} face', 'Cries', 'Shakes {his} head', 'Says a word', 'Signs', 'Uses {his} AAC'] },
    { s: 3, key: 'want', ask: 'How does {he} ask for something?', many: true, unsure: true, list: ['Pulls your hand', 'Points', 'Brings it to you', 'Cries', 'Says a word', 'Signs', 'Uses {his} AAC'] },
    { s: 3, key: 'pain', ask: 'How do you know {he} is hurt?', many: true, unsure: true, list: ['Cries', 'Goes quiet', 'Holds the place', 'Gets angry', 'Says a word', 'Comes to you'] },
    { s: 4, key: 'love', ask: 'What does {he} love most?', many: true, list: ['Music', 'Water', 'Swinging', 'Running', 'Videos', 'Being held', 'Food', 'One special toy'] },
    { s: 4, key: 'happy', ask: 'How do you know {he} is happy?', many: true, unsure: true, list: ['Smiles', 'Laughs', 'Jumps', 'Flaps {his} hands', 'Hums or sings', 'Comes close'] }
  ],

  // how each kind of card turns into one daily question
  daily: {
    upset: { ask: '{when}. What did {he} do today?', none: 'It didn\'t happen', calm: '{He} stayed calm' },
    no: { ask: 'How did {he} say no today?', none: '{He} didn\'t' },
    want: { ask: 'How did {he} ask for things today?', none: '{He} didn\'t ask' },
    pain: { ask: 'Was {he} hurt today? How did you know?', none: '{He} wasn\'t hurt' },
    happy: { ask: 'A happy moment today?', none: 'Not today' }
  },
  fresh: 'Something new',
  spare: [
    { id: 'eat', ask: 'How did {he} eat today?', list: ['Well', 'A little', 'Refused'] },
    { id: 'sleep', ask: 'How did {he} sleep?', list: ['Well', 'Woke often', 'Slept late'] },
    { id: 'play', ask: 'Did {he} play with someone?', list: ['Yes', 'Near them', 'Alone'] }
  ],
  cough: { id: 'cough', ask: 'Coughing while {he} eats?', list: ['No', 'Once', 'Often'], warn: { Often: 'cough' } },
  hard: { id: 'hard', ask: 'A hard moment today?', list: ['No', 'One', 'More than one'] },

  // after a hard moment. Questions marked safe are asked first, for everything the parent saw
  see: 'What did you see?', worst: 'Which was hardest?',
  behaviours: {
    'Cried or screamed': [{ ask: 'Did it sound different from usual?', list: ['No', 'Yes', 'Not sure'] }, { ask: 'Could {he} still tell you what {he} wanted?', list: ['Yes', 'A little', 'No'] }],
    'Dropped or refused': [{ ask: 'What was {he} asked to do?', list: ['Eat', 'Wash or dress', 'Study', 'Stop playing', 'Go out'] }, { ask: 'Did {he} do it later?', list: ['By {himself}', 'With help', 'Not today'] }],
    'Hit someone': [{ ask: 'What did {he} do?', list: ['Hit', 'Bit', 'Kicked', 'Scratched', 'Pulled hair'] }, { ask: 'Who was it?', list: ['Me', 'Brother or sister', 'Another child', 'Someone else'] }],
    'Hurt {himself}': [{ ask: 'Is {he} hurt now?', safe: true, list: ['No', 'A small mark', 'Bleeding or swelling', 'Sleepy or vomiting'], warn: { 'Bleeding or swelling': 'hurt', 'Sleepy or vomiting': 'hurt' } }, { ask: 'What did {he} do?', list: ['Hit {his} head', 'Bit {himself}', 'Scratched', 'Pulled {his} hair', 'Something else'] }],
    'Threw or broke': [{ ask: 'What did {he} throw or break?', list: ['A toy', 'Food', 'Something breakable', 'Something heavy'] }, { ask: 'Did {he} throw it at someone?', list: ['No', 'Yes', 'Not sure'] }],
    'Ran away': [{ ask: 'Where did {he} go?', list: ['Another room', 'Out of the house', 'Near a road', 'In a shop'] }, { ask: 'Was {he} out of your sight?', list: ['No', 'Yes'] }],
    'Hid or shut down': [{ ask: 'Did {he} respond when you touched {him}?', safe: true, list: ['Yes', 'No', 'I didn\'t try'], warn: { No: 'blank' } }, { ask: 'What was around {him}?', list: ['Loud sound', 'Many people', 'Bright light', 'A new place', 'Not sure'] }],
    'Same movement': [{ ask: 'Which movement?', list: ['Flapping', 'Rocking', 'Spinning', 'Jumping', 'Something else'] }, { ask: 'Did it hurt {him} or stop {his} play?', list: ['No, {he} was happy', 'Stopped {his} play', 'Hurt {him}'] }],
    'Ate a non-food': [{ ask: 'What did {he} eat?', safe: true, list: ['Soil or chalk', 'Paper or cloth', 'Hair', 'Plastic', 'Battery, magnet or sharp thing'], warn: { 'Battery, magnet or sharp thing': 'ate' } }],
    'Something else': []
  },
  after: [
    { ask: 'What came just before?', list: ['Had to wait', 'Told no', 'Noise', 'Had to stop', 'Not sure'] },
    { ask: 'What happened next?', list: ['{He} got what {he} wanted', 'We stopped asking', 'I held {him}', '{He} was left alone', 'Something else'] },
    { ask: 'How long did it last?', list: ['Under 5 minutes', '5 to 15', 'Longer'] },
    { ask: 'Could {he} be unwell or in pain?', list: ['No', 'Not sure', 'Yes'], warn: { Yes: 'pain' } }
  ],

  // red screens. A doctor must check these before any family uses the app
  warnings: {
    cough: ['Tell {his} doctor today.', 'Ask for a swallowing check. If {he} can\'t breathe, call 112.'],
    hurt: ['Take {him} to a doctor now.', 'Press a clean cloth on any bleeding. If {he} hit {his} head and is sleepy, vomits or won\'t wake, call 112.'],
    ate: ['Go to a hospital now.', 'Don\'t wait for {him} to look ill. Don\'t make {him} vomit. If {he} can\'t breathe, call 112.'],
    blank: ['Tell {his} doctor today.', 'If it happens again, film it. If {he} jerks or can\'t be woken, call 112.'],
    pain: ['Show {him} to a doctor.', 'Pain can look like bad behaviour. If {he} can\'t breathe or can\'t be woken, call 112.']
  }
};
