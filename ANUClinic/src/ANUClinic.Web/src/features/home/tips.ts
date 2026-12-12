/** Finals-week tips shown on the Home page. Edit the wording here; the page just renders this list. */
export type Tip = { title: string; points: string[] };

export const FINALS_TIPS: Tip[] = [
  {
    title: "Protect your sleep",
    points: [
      "Aim for 7 to 9 hours. Memory is consolidated while you sleep, so an all-nighter costs more than it gains.",
      "Keep the same wake-up time every day, even after a late exam.",
      "Stop caffeine about 8 hours before bed and put the phone away 30 minutes before.",
    ],
  },
  {
    title: "Take real breaks",
    points: [
      "Study in blocks of 25 to 50 minutes, then take 5 to 10 minutes away from the screen.",
      "Walk, stretch or get some daylight. Scrolling is not a break.",
      "Drink water and eat proper meals. Skipping food makes focus and mood worse.",
    ],
  },
  {
    title: "Calm down in two minutes",
    points: [
      "Box breathing: breathe in for 4, hold for 4, out for 4, hold for 4. Repeat four times.",
      "Make the out-breath longer than the in-breath (in for 4, out for 6). It slows the heart rate.",
      "5-4-3-2-1 grounding: name 5 things you see, 4 you hear, 3 you can touch, 2 you smell, 1 you taste.",
    ],
  },
  {
    title: "Plan the week, not just tonight",
    points: [
      "Write every exam date down, then work backwards and give each subject its own days.",
      "Split each subject into small tasks you can tick off. Start with the hardest one while you're fresh.",
      "Test yourself with past papers and recall instead of rereading notes.",
      "Leave one free evening. A plan with no slack falls apart on the first bad day.",
    ],
  },
  {
    title: "Keep things in perspective",
    points: [
      "One exam does not decide your future. Do your best on this one, then let it go.",
      "Talk to a friend, family member or classmate. Saying it out loud makes it smaller.",
      "Limit the post-exam answer comparisons. They rarely help.",
    ],
  },
];

/** Signs that it's time to see a doctor rather than push through. */
export const WHEN_TO_BOOK: string[] = [
  "You can't sleep, or sleep far too much, for more than a few nights in a row.",
  "Headaches, stomach pain, a racing heart or chest tightness keep coming back.",
  "You're panicking, crying often, or can't concentrate at all.",
  "You've stopped eating properly or you're relying on energy drinks or pills to keep going.",
  "You're ill (fever, flu, infection) and need a check-up or a medical note.",
];
