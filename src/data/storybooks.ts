import { ProgressState, StorybookDef } from '../types/game';
import { applyMissionDelta } from '../game/missionsThemes';

export const STORYBOOKS_DATA: StorybookDef[] = [
  {
    id: 'pips-sunny-picnic',
    title: "Pip's Sunny Picnic",
    hebrewTitle: 'הפיקניק השמשי של פיפ',
    levelLabel: 'Starter Story · 4 Pages',
    coverImage: './src/assets/images/story_picnic_cover_1797094042950.jpg',
    accentColor: '#0D9488',
    surfaceBg: '#CCFBF1',
    rewardStars: 2,
    pages: [
      {
        id: 'picnic-1',
        sentence: 'Pip the green dragon sits on a red mat.',
        hebrewTranslation: 'פיפ הדרקון הירוק יושב על מחצלת אדומה.',
        spotlightWord: 'green',
        sceneTokens: ['green', 'sit', 'red'],
        accentBg: '#ECFDF5',
      },
      {
        id: 'picnic-2',
        sentence: 'A happy orange cat comes to play.',
        hebrewTranslation: 'חתול כתום ושמח בא לשחק.',
        spotlightWord: 'cat',
        sceneTokens: ['cat', 'orange', 'sun'],
        accentBg: '#FFF7ED',
      },
      {
        id: 'picnic-3',
        sentence: 'The brown dog brings one big red apple.',
        hebrewTranslation: 'הכלב החום מביא תפוח אדום וגדול.',
        spotlightWord: 'apple',
        sceneTokens: ['dog', 'one', 'apple'],
        accentBg: '#FEF2F2',
      },
      {
        id: 'picnic-4',
        sentence: 'Pip, cat, and dog smile in the warm sun!',
        hebrewTranslation: 'פיפ, החתול והכלב מחייכים בשמש החמימה!',
        spotlightWord: 'sun',
        sceneTokens: ['sun', 'cat', 'dog'],
        accentBg: '#FEFCE8',
      },
    ],
    quiz: [
      {
        id: 'picnic-q1',
        prompt: 'Who brings a big red apple?',
        hebrewHint: 'מי מביא תפוח אדום וגדול?',
        options: [
          { id: 'dog', label: 'dog', visualId: 'dog' },
          { id: 'fish', label: 'fish', visualId: 'fish' },
          { id: 'bird', label: 'bird', visualId: 'bird' },
        ],
        correctOptionId: 'dog',
      },
      {
        id: 'picnic-q2',
        prompt: 'What color is Pip the dragon?',
        hebrewHint: 'באיזה צבע הדרקון פיפ?',
        options: [
          { id: 'green', label: 'green', visualId: 'green' },
          { id: 'blue', label: 'blue', visualId: 'blue' },
          { id: 'pink', label: 'pink', visualId: 'pink' },
        ],
        correctOptionId: 'green',
      },
    ],
  },
  {
    id: 'ollies-missing-hat',
    title: "Ollie's Missing Hat",
    hebrewTitle: 'הכובע האבוד של אולי',
    levelLabel: 'Starter Story · 4 Pages',
    coverImage: './src/assets/images/story_owl_hat_1797094043592.jpg',
    accentColor: '#D97706',
    surfaceBg: '#FEF3C7',
    rewardStars: 2,
    pages: [
      {
        id: 'owl-1',
        sentence: 'Ollie the owl looks down from the treehouse.',
        hebrewTranslation: 'אולי הינשוף מביט למטה מבית העץ.',
        spotlightWord: 'owl',
        sceneTokens: ['bird', 'sun', 'map'],
        accentBg: '#FFFBEB',
      },
      {
        id: 'owl-2',
        sentence: 'Where is my favorite red hat today?',
        hebrewTranslation: 'איפה הכובע האדום האהוב שלי היום?',
        spotlightWord: 'hat',
        sceneTokens: ['hat', 'red', 'bag'],
        accentBg: '#FEF2F2',
      },
      {
        id: 'owl-3',
        sentence: 'He sees a blue ball and a green book.',
        hebrewTranslation: 'הוא רואה כדור כחול וספר ירוק.',
        spotlightWord: 'book',
        sceneTokens: ['blue', 'ball', 'book'],
        accentBg: '#EFF6FF',
      },
      {
        id: 'owl-4',
        sentence: 'Look! The red hat sits right next to the book!',
        hebrewTranslation: 'הנה! הכובע האדום מונח ממש ליד הספר!',
        spotlightWord: 'ball',
        sceneTokens: ['hat', 'book', 'ball'],
        accentBg: '#ECFDF5',
      },
    ],
    quiz: [
      {
        id: 'owl-q1',
        prompt: 'What is Ollie looking for?',
        hebrewHint: 'מה אולי מחפש?',
        options: [
          { id: 'hat', label: 'hat', visualId: 'hat' },
          { id: 'pen', label: 'pen', visualId: 'pen' },
          { id: 'box', label: 'box', visualId: 'box' },
        ],
        correctOptionId: 'hat',
      },
      {
        id: 'owl-q2',
        prompt: 'What color is the ball on the grass?',
        hebrewHint: 'באיזה צבע הכדור על הדשא?',
        options: [
          { id: 'blue', label: 'blue', visualId: 'blue' },
          { id: 'yellow', label: 'yellow', visualId: 'yellow' },
          { id: 'black', label: 'black', visualId: 'black' },
        ],
        correctOptionId: 'blue',
      },
    ],
  },
  {
    id: 'day-at-coral-cove',
    title: 'A Day at Coral Cove',
    hebrewTitle: 'יום במפרץ האלמוגים',
    levelLabel: 'Starter Story · 4 Pages',
    coverImage: './src/assets/images/story_coral_cove_1797094043429.jpg',
    accentColor: '#0284C7',
    surfaceBg: '#E0F2FE',
    rewardStars: 2,
    pages: [
      {
        id: 'cove-1',
        sentence: 'Sunny the puppy runs fast on the warm sand.',
        hebrewTranslation: 'סאני הגור רץ מהר על החול החמים.',
        spotlightWord: 'run',
        sceneTokens: ['dog', 'run', 'sun'],
        accentBg: '#FEFCE8',
      },
      {
        id: 'cove-2',
        sentence: 'A green frog hops up and waves hello!',
        hebrewTranslation: 'צפרדע ירוקה מנתרת למעלה ומנופפת לשלום!',
        spotlightWord: 'frog',
        sceneTokens: ['frog', 'green', 'hop'],
        accentBg: '#ECFDF5',
      },
      {
        id: 'cove-3',
        sentence: 'One bright blue fish jumps in the water.',
        hebrewTranslation: 'דג כחול ובהיר קופץ בתוך המים.',
        spotlightWord: 'fish',
        sceneTokens: ['fish', 'blue', 'jump'],
        accentBg: '#EFF6FF',
      },
      {
        id: 'cove-4',
        sentence: 'Three friends swim, sing, and clap together!',
        hebrewTranslation: 'שלושה חברים שוחים, שרים ומוחאים כפיים יחד!',
        spotlightWord: 'swim',
        sceneTokens: ['three', 'swim', 'clap'],
        accentBg: '#F0F9FF',
      },
    ],
    quiz: [
      {
        id: 'cove-q1',
        prompt: 'Which friend hops on a green leaf?',
        hebrewHint: 'איזה חבר מנתר על עלה ירוק?',
        options: [
          { id: 'frog', label: 'frog', visualId: 'frog' },
          { id: 'lion', label: 'lion', visualId: 'lion' },
          { id: 'cow', label: 'cow', visualId: 'cow' },
        ],
        correctOptionId: 'frog',
      },
      {
        id: 'cove-q2',
        prompt: 'How many friends play at Coral Cove?',
        hebrewHint: 'כמה חברים משחקים במפרץ האלמוגים?',
        options: [
          { id: 'three', label: 'three', visualId: 'three' },
          { id: 'ten', label: 'ten', visualId: 'ten' },
          { id: 'one', label: 'one', visualId: 'one' },
        ],
        correctOptionId: 'three',
      },
    ],
  },
  {
    id: 'starlight-rocket-trip',
    title: 'Starlight Rocket Trip',
    hebrewTitle: 'טיסת הטיל לכוכבים',
    levelLabel: 'Level-Up Story · 4 Pages',
    coverImage: './src/assets/images/story_rocket_trip_1797347224095.jpg',
    accentColor: '#4F46E5',
    surfaceBg: '#E0E7FF',
    rewardStars: 3,
    pages: [
      {
        id: 'rocket-1',
        sentence: 'Pip puts on a white helmet and jumps into the jet.',
        hebrewTranslation: 'פיפ חובש קסדה לבנה וקופץ לתוך המטוס.',
        spotlightWord: 'jet',
        sceneTokens: ['jet', 'white', 'jump'],
        accentBg: '#EEF2FF',
      },
      {
        id: 'rocket-2',
        sentence: 'Three, two, one! The bright rocket flies up high!',
        hebrewTranslation: 'שלוש, שתיים, אחת! הטיל הזוהר טס גבוה למעלה!',
        spotlightWord: 'three',
        sceneTokens: ['three', 'two', 'one'],
        accentBg: '#FEF3C7',
      },
      {
        id: 'rocket-3',
        sentence: 'Look out the window at the yellow sun and blue sky.',
        hebrewTranslation: 'הביטו מהחלון אל השמש הצהובה והשמיים הכחולים.',
        spotlightWord: 'yellow',
        sceneTokens: ['yellow', 'sun', 'blue'],
        accentBg: '#EFF6FF',
      },
      {
        id: 'rocket-4',
        sentence: 'Pip waves from space and lands safely back on the mat!',
        hebrewTranslation: 'פיפ מנופף מהחלל ונוחת בבטחה בחזרה על השטיח!',
        spotlightWord: 'clap',
        sceneTokens: ['clap', 'jet', 'sun'],
        accentBg: '#ECFDF5',
      },
    ],
    quiz: [
      {
        id: 'rocket-q1',
        prompt: 'What does Pip jump into to fly into space?',
        hebrewHint: 'לאיזה כלי פיפ קופץ כדי לטוס לחלל?',
        options: [
          { id: 'jet', label: 'jet', visualId: 'jet' },
          { id: 'bus', label: 'bus', visualId: 'bus' },
          { id: 'van', label: 'van', visualId: 'van' },
        ],
        correctOptionId: 'jet',
      },
      {
        id: 'rocket-q2',
        prompt: 'What color is the sun outside the window?',
        hebrewHint: 'באיזה צבע השמש מחוץ לחלון?',
        options: [
          { id: 'yellow', label: 'yellow', visualId: 'yellow' },
          { id: 'black', label: 'black', visualId: 'black' },
          { id: 'pink', label: 'pink', visualId: 'pink' },
        ],
        correctOptionId: 'yellow',
      },
    ],
  },
  {
    id: 'rainy-day-umbrella',
    title: 'Rainy Day Umbrella',
    hebrewTitle: 'יום גשום עם מטרייה',
    levelLabel: 'Level-Up Story · 4 Pages',
    coverImage: './src/assets/images/story_rainy_umbrella_1797347224037.jpg',
    accentColor: '#0369A1',
    surfaceBg: '#E0F2FE',
    rewardStars: 3,
    pages: [
      {
        id: 'rain-1',
        sentence: 'Drop, drop! Cool water falls from the soft clouds.',
        hebrewTranslation: 'טיף טף! מים קרירים יורדים מהעננים הרכים.',
        spotlightWord: 'water',
        sceneTokens: ['water', 'blue', 'bird'],
        accentBg: '#F0F9FF',
      },
      {
        id: 'rain-2',
        sentence: 'Snowy the owl opens one big yellow umbrella.',
        hebrewTranslation: 'סנואי הינשוף פותח מטרייה צהובה וגדולה.',
        spotlightWord: 'umbrella',
        sceneTokens: ['umbrella', 'yellow', 'one'],
        accentBg: '#FEFCE8',
      },
      {
        id: 'rain-3',
        sentence: 'A green frog hops into the puddle and smiles.',
        hebrewTranslation: 'צפרדע ירוקה קופצת לשלולית ומחייכת.',
        spotlightWord: 'hop',
        sceneTokens: ['frog', 'green', 'hop'],
        accentBg: '#ECFDF5',
      },
      {
        id: 'rain-4',
        sentence: 'Two friends sing and clap in the gentle rain!',
        hebrewTranslation: 'שני חברים שרים ומוחאים כפיים בגשם העדין!',
        spotlightWord: 'sing',
        sceneTokens: ['two', 'sing', 'clap'],
        accentBg: '#EFF6FF',
      },
    ],
    quiz: [
      {
        id: 'rain-q1',
        prompt: 'What does Snowy the owl open in the rain?',
        hebrewHint: 'מה סנואי הינשוף פותח בגשם?',
        options: [
          { id: 'umbrella', label: 'umbrella', visualId: 'umbrella' },
          { id: 'hat', label: 'hat', visualId: 'hat' },
          { id: 'box', label: 'box', visualId: 'box' },
        ],
        correctOptionId: 'umbrella',
      },
      {
        id: 'rain-q2',
        prompt: 'Who hops into the puddle with Snowy?',
        hebrewHint: 'מי קופץ לשלולית יחד עם סנואי?',
        options: [
          { id: 'frog', label: 'frog', visualId: 'frog' },
          { id: 'lion', label: 'lion', visualId: 'lion' },
          { id: 'duck', label: 'duck', visualId: 'duck' },
        ],
        correctOptionId: 'frog',
      },
    ],
  },
  {
    id: 'little-foxs-school-bag',
    title: "Little Fox's School Bag",
    hebrewTitle: 'תיק בית הספר של השועל',
    levelLabel: 'Level-Up Story · 4 Pages',
    coverImage: './src/assets/images/story_fox_schoolbag_1797347223966.jpg',
    accentColor: '#EA580C',
    surfaceBg: '#FFEDD5',
    rewardStars: 3,
    pages: [
      {
        id: 'fox-1',
        sentence: 'Little fox packs a bright green bag for school.',
        hebrewTranslation: 'השועל הקטן אורז תיק ירוק וזוהר לבית הספר.',
        spotlightWord: 'bag',
        sceneTokens: ['fox', 'bag', 'green'],
        accentBg: '#ECFDF5',
      },
      {
        id: 'fox-2',
        sentence: 'He puts one red apple and two pens inside.',
        hebrewTranslation: 'הוא שם בפנים תפוח אדום אחד ושני עטים.',
        spotlightWord: 'pen',
        sceneTokens: ['apple', 'red', 'pen'],
        accentBg: '#FEF2F2',
      },
      {
        id: 'fox-3',
        sentence: 'At the treehouse desk, he opens his favorite book.',
        hebrewTranslation: 'ליד השולחן בבית העץ, הוא פותח את הספר האהוב עליו.',
        spotlightWord: 'desk',
        sceneTokens: ['desk', 'book', 'read'],
        accentBg: '#FFF7ED',
      },
      {
        id: 'fox-4',
        sentence: 'Little fox can read ten new words today!',
        hebrewTranslation: 'השועל הקטן יכול לקרוא עשר מילים חדשות היום!',
        spotlightWord: 'read',
        sceneTokens: ['read', 'ten', 'fox'],
        accentBg: '#FEFCE8',
      },
    ],
    quiz: [
      {
        id: 'fox-q1',
        prompt: 'What fruit does the fox pack in his bag?',
        hebrewHint: 'איזה פרי השועל אורז בתיק?',
        options: [
          { id: 'apple', label: 'apple', visualId: 'apple' },
          { id: 'egg', label: 'egg', visualId: 'egg' },
          { id: 'nut', label: 'nut', visualId: 'nut' },
        ],
        correctOptionId: 'apple',
      },
      {
        id: 'fox-q2',
        prompt: 'How many pens does the fox put inside?',
        hebrewHint: 'כמה עטים השועל שם בתיק?',
        options: [
          { id: 'two', label: 'two', visualId: 'two' },
          { id: 'ten', label: 'ten', visualId: 'ten' },
          { id: 'one', label: 'one', visualId: 'one' },
        ],
        correctOptionId: 'two',
      },
    ],
  },
  {
    id: 'sunny-garden-helpers',
    title: 'Sunny Garden Helpers',
    hebrewTitle: 'עוזרי הגינה השמשית',
    levelLabel: 'Everyday Adventures · 4 Pages',
    coverImage: './src/assets/images/story_garden_helpers_1797349292206.jpg',
    accentColor: '#15803D',
    surfaceBg: '#DCFCE7',
    rewardStars: 3,
    pages: [
      {
        id: 'garden-1',
        sentence: 'Pip and Sunny water the bright yellow flowers.',
        hebrewTranslation: 'פיפ וסאני משקים את הפרחים הצהובים והבהירים.',
        spotlightWord: 'flowers',
        sceneTokens: ['flower', 'yellow', 'water'],
        accentBg: '#ECFDF5',
      },
      {
        id: 'garden-2',
        sentence: 'One small red bug rests on a green leaf.',
        hebrewTranslation: 'חיפושית אדומה וקטנה נחה על עלה ירוק.',
        spotlightWord: 'bug',
        sceneTokens: ['bug', 'red', 'green'],
        accentBg: '#FEF2F2',
      },
      {
        id: 'garden-3',
        sentence: 'Look at the tall tree with ten red apples!',
        hebrewTranslation: 'הביטו בעץ הגבוה עם עשרה תפוחים אדומים!',
        spotlightWord: 'apples',
        sceneTokens: ['ten', 'apple', 'red'],
        accentBg: '#FEFCE8',
      },
      {
        id: 'garden-4',
        sentence: 'The happy friends sit and smile in the garden.',
        hebrewTranslation: 'החברים השמחים יושבים ומחייכים בגינה.',
        spotlightWord: 'smile',
        sceneTokens: ['dog', 'sun', 'flower'],
        accentBg: '#F0FDF4',
      },
    ],
    quiz: [
      {
        id: 'garden-q1',
        prompt: 'What color are the bright flowers in the garden?',
        hebrewHint: 'באיזה צבע הפרחים הבהירים בגינה?',
        options: [
          { id: 'yellow', label: 'yellow', visualId: 'yellow' },
          { id: 'blue', label: 'blue', visualId: 'blue' },
          { id: 'black', label: 'black', visualId: 'black' },
        ],
        correctOptionId: 'yellow',
      },
      {
        id: 'garden-q2',
        prompt: 'Which small red friend rests on a green leaf?',
        hebrewHint: 'איזה חבר קטן ואדום נח על העלה הירוק?',
        options: [
          { id: 'bug', label: 'bug', visualId: 'bug' },
          { id: 'frog', label: 'frog', visualId: 'frog' },
          { id: 'fish', label: 'fish', visualId: 'fish' },
        ],
        correctOptionId: 'bug',
      },
      {
        id: 'garden-q3',
        prompt: 'How many red apples grow on the tall tree?',
        hebrewHint: 'כמה תפוחים אדומים גדלים על העץ הגבוה?',
        options: [
          { id: 'ten', label: 'ten', visualId: 'ten' },
          { id: 'two', label: 'two', visualId: 'two' },
          { id: 'one', label: 'one', visualId: 'one' },
        ],
        correctOptionId: 'ten',
      },
    ],
  },
  {
    id: 'the-sweet-bakery',
    title: 'The Sweet Bakery',
    hebrewTitle: 'המאפייה המתוקה',
    levelLabel: 'Everyday Adventures · 4 Pages',
    coverImage: './src/assets/images/story_sweet_bakery_1797349293296.jpg',
    accentColor: '#D97706',
    surfaceBg: '#FEF3C7',
    rewardStars: 3,
    pages: [
      {
        id: 'bakery-1',
        sentence: 'Chef cat puts on a big white baker hat.',
        hebrewTranslation: 'החתול השף חובש כובע אופה לבן וגדול.',
        spotlightWord: 'hat',
        sceneTokens: ['cat', 'hat', 'white'],
        accentBg: '#FFFBEB',
      },
      {
        id: 'bakery-2',
        sentence: 'He bakes one warm cake and fresh bread.',
        hebrewTranslation: 'הוא אופה עוגה חמה אחת ולחם טרי.',
        spotlightWord: 'cake',
        sceneTokens: ['cake', 'bread', 'one'],
        accentBg: '#FFF7ED',
      },
      {
        id: 'bakery-3',
        sentence: 'Red berry jam sits next to six star cookies.',
        hebrewTranslation: 'ריבת תות אדומה מונחת ליד שש עוגיות כוכבים.',
        spotlightWord: 'jam',
        sceneTokens: ['jam', 'cookie', 'six'],
        accentBg: '#FEF2F2',
      },
      {
        id: 'bakery-4',
        sentence: 'Friends clap, share cookies, and drink cool milk.',
        hebrewTranslation: 'החברים מוחאים כפיים, חולקים עוגיות ושותים חלב קריר.',
        spotlightWord: 'cookies',
        sceneTokens: ['clap', 'cookie', 'milk'],
        accentBg: '#FEFCE8',
      },
    ],
    quiz: [
      {
        id: 'bakery-q1',
        prompt: 'Who wears the big white baker hat?',
        hebrewHint: 'מי חובש את כובע האופה הלבן והגדול?',
        options: [
          { id: 'cat', label: 'cat', visualId: 'cat' },
          { id: 'dog', label: 'dog', visualId: 'dog' },
          { id: 'fox', label: 'fox', visualId: 'fox' },
        ],
        correctOptionId: 'cat',
      },
      {
        id: 'bakery-q2',
        prompt: 'What red treat sits next to the star cookies?',
        hebrewHint: 'איזה פינוק אדום מונח ליד עוגיות הכוכבים?',
        options: [
          { id: 'jam', label: 'jam', visualId: 'jam' },
          { id: 'box', label: 'box', visualId: 'box' },
          { id: 'map', label: 'map', visualId: 'map' },
        ],
        correctOptionId: 'jam',
      },
      {
        id: 'bakery-q3',
        prompt: 'How many star cookies are on the tray?',
        hebrewHint: 'כמה עוגיות כוכבים יש על המגש?',
        options: [
          { id: 'six', label: 'six', visualId: 'six' },
          { id: 'three', label: 'three', visualId: 'three' },
          { id: 'one', label: 'one', visualId: 'one' },
        ],
        correctOptionId: 'six',
      },
    ],
  },
  {
    id: 'cozy-bedtime-stars',
    title: 'Cozy Bedtime Stars',
    hebrewTitle: 'כוכבים לפני השינה',
    levelLabel: 'Everyday Adventures · 4 Pages',
    coverImage: './src/assets/images/story_bedtime_stars_1797349292831.jpg',
    accentColor: '#4338CA',
    surfaceBg: '#E0E7FF',
    rewardStars: 3,
    pages: [
      {
        id: 'bedtime-1',
        sentence: 'Snowy owl and little fox wash with cool water.',
        hebrewTranslation: 'סנואי הינשוף והשועל הקטן שוטפים פנים במים קרירים.',
        spotlightWord: 'water',
        sceneTokens: ['owl', 'fox', 'water'],
        accentBg: '#EFF6FF',
      },
      {
        id: 'bedtime-2',
        sentence: 'Little fox climbs into his soft red and blue bed.',
        hebrewTranslation: 'השועל הקטן נכנס למיטה הרכה האדומה והכחולה שלו.',
        spotlightWord: 'bed',
        sceneTokens: ['fox', 'bed', 'blue'],
        accentBg: '#EEF2FF',
      },
      {
        id: 'bedtime-3',
        sentence: 'Snowy owl reads two pages from a favorite book.',
        hebrewTranslation: 'סנואי הינשוף קורא שני עמודים מספר אהוב.',
        spotlightWord: 'book',
        sceneTokens: ['owl', 'two', 'book'],
        accentBg: '#F5F3FF',
      },
      {
        id: 'bedtime-4',
        sentence: 'They see one yellow moon and five bright stars.',
        hebrewTranslation: 'הם רואים ירח צהוב אחד וחמישה כוכבים בהירים.',
        spotlightWord: 'moon',
        sceneTokens: ['moon', 'star', 'five'],
        accentBg: '#FEFCE8',
      },
    ],
    quiz: [
      {
        id: 'bedtime-q1',
        prompt: 'Who reads two pages from a favorite book?',
        hebrewHint: 'מי קורא שני עמודים מספר אהוב?',
        options: [
          { id: 'owl', label: 'owl', visualId: 'owl' },
          { id: 'frog', label: 'frog', visualId: 'frog' },
          { id: 'duck', label: 'duck', visualId: 'duck' },
        ],
        correctOptionId: 'owl',
      },
      {
        id: 'bedtime-q2',
        prompt: 'Where does little fox climb to sleep?',
        hebrewHint: 'לאן השועל הקטן נכנס כדי לישון?',
        options: [
          { id: 'bed', label: 'bed', visualId: 'bed' },
          { id: 'bus', label: 'bus', visualId: 'bus' },
          { id: 'jet', label: 'jet', visualId: 'jet' },
        ],
        correctOptionId: 'bed',
      },
      {
        id: 'bedtime-q3',
        prompt: 'How many bright stars shine outside the window?',
        hebrewHint: 'כמה כוכבים בהירים זורחים מחוץ לחלון?',
        options: [
          { id: 'five', label: 'five', visualId: 'five' },
          { id: 'ten', label: 'ten', visualId: 'ten' },
          { id: 'one', label: 'one', visualId: 'one' },
        ],
        correctOptionId: 'five',
      },
    ],
  },
];

export interface StoryWordToken {
  display: string;
  cleanWord: string;
}

export function tokenizeStorySentence(sentence: string): StoryWordToken[] {
  return sentence
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((raw) => ({
      display: raw,
      cleanWord: raw.replace(/^[^a-zA-Z0-9']+|[^a-zA-Z0-9']+$/g, ''),
    }));
}

export function applyStoryCompletionToProgress(
  progress: ProgressState,
  storyId: string,
  learnedWords: string[] = []
): {
  nextProgress: ProgressState;
  starsAwarded: number;
  newlyUnlockedBadges: string[];
} {
  const story = STORYBOOKS_DATA.find((s) => s.id === storyId);
  const starsAwarded = story?.rewardStars ?? 2;
  const nextTotalStars = progress.totalStars + starsAwarded;
  const nextBalance = progress.starBalance + starsAwarded;

  const completedStoryIds = progress.stories.completedStoryIds.includes(storyId)
    ? progress.stories.completedStoryIds
    : [...progress.stories.completedStoryIds, storyId];

  const masteredWordSet = new Set(progress.masteredWords);
  for (const w of learnedWords) {
    const normalized = w.trim().toLowerCase();
    if (normalized) masteredWordSet.add(normalized);
  }

  const badgeSet = new Set(progress.unlockedBadges);
  const newlyUnlockedBadges: string[] = [];

  if (!badgeSet.has('story-explorer')) {
    badgeSet.add('story-explorer');
    newlyUnlockedBadges.push('story-explorer');
  }
  if (nextTotalStars >= 15 && !badgeSet.has('island-champion')) {
    badgeSet.add('island-champion');
    newlyUnlockedBadges.push('island-champion');
  }
  if (masteredWordSet.size >= 8 && !badgeSet.has('word-collector')) {
    badgeSet.add('word-collector');
    newlyUnlockedBadges.push('word-collector');
  }

  const nextProgress: ProgressState = {
    ...progress,
    totalStars: nextTotalStars,
    starBalance: nextBalance,
    masteredWords: Array.from(masteredWordSet),
    unlockedBadges: Array.from(badgeSet),
    stories: {
      completedStoryIds,
      totalStoriesRead: progress.stories.totalStoriesRead + 1,
    },
    missions: applyMissionDelta(progress.missions, {
      stars: starsAwarded,
    }),
  };

  return {
    nextProgress,
    starsAwarded,
    newlyUnlockedBadges,
  };
}
