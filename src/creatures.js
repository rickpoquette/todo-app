// Every expedition meets one animal. Finishing the expedition adds the
// animal to the field journal with its first fact; three paw prints
// unlocks the second.
//
// sky / ground color the habitat scene. `water` means the whole scene is
// under water. `lift` raises animals that fly or swim off the ground.

export const CREATURES = {
  rabbit: {
    name: 'Rabbit', habitat: 'Backyard', sky: '#bfe4f6', ground: '#7cc36a',
    facts: [
      'A rabbit can see almost all the way around without turning its head.',
      'Rabbits thump a back foot on the ground to warn others of danger.',
    ],
  },
  fox: {
    name: 'Red fox', habitat: 'Forest', sky: '#cdebd6', ground: '#4f9a5b',
    facts: [
      'A red fox can hear a mouse squeak from far across a field.',
      'Foxes leap up and dive nose-first into deep snow to catch food.',
    ],
  },
  frog: {
    name: 'Frog', habitat: 'Pond', sky: '#c9ecf0', ground: '#5bb08a',
    facts: [
      'A frog does not drink with its mouth. It soaks up water through its skin.',
      'Some frogs can jump twenty times the length of their own body.',
    ],
  },
  cheetah: {
    name: 'Cheetah', habitat: 'Savanna', sky: '#fbe3a8', ground: '#d9b45a',
    facts: [
      'The cheetah is the fastest animal on land.',
      'A cheetah can go from standing still to highway speed in about three seconds.',
    ],
  },
  turtle: {
    name: 'Sea turtle', habitat: 'Ocean', sky: '#7cc8e8', ground: '#e8d9a6', water: true, lift: true,
    facts: [
      'Sea turtles have been swimming in the oceans since the time of the dinosaurs.',
      'A mother sea turtle swims back to the beach where she hatched to lay her eggs.',
    ],
  },
  toucan: {
    name: 'Toucan', habitat: 'Rainforest', sky: '#bfe8c4', ground: '#2f8f5b', lift: true,
    facts: [
      "A toucan's giant bill is very light, like a hard sponge.",
      'A toucan cools off by letting heat escape through its bill.',
    ],
  },
  polarbear: {
    name: 'Polar bear', habitat: 'Arctic', sky: '#cfe6f7', ground: '#f4f8fb',
    facts: [
      'Under its white fur, a polar bear has black skin.',
      'A polar bear can swim for days without stopping.',
    ],
  },
  eagle: {
    name: 'Bald eagle', habitat: 'Mountains', sky: '#c5dcf5', ground: '#8fa3a0', lift: true,
    facts: [
      'An eagle can spot a rabbit from more than a mile away.',
      'A bald eagle nest can weigh more than a ton.',
    ],
  },
  shark: {
    name: 'Shark', habitat: 'Coral reef', sky: '#5fb7dc', ground: '#f0b8a0', water: true, lift: true,
    facts: [
      'A shark has no bones. Its skeleton is bendy, like your ears.',
      'Sharks grow new teeth their whole lives.',
    ],
  },
  tiger: {
    name: 'Tiger', habitat: 'Jungle', sky: '#d5edb8', ground: '#5fa04a',
    facts: [
      'No two tigers have the same stripes.',
      'Tigers love water and are strong swimmers.',
    ],
  },
  owl: {
    name: 'Owl', habitat: 'Night woods', sky: '#3b4a7a', ground: '#2c5a48', night: true,
    facts: [
      'An owl cannot move its eyes, so it turns its whole head.',
      'Owl feathers are so soft that an owl can fly almost without a sound.',
    ],
  },
  camel: {
    name: 'Camel', habitat: 'Desert', sky: '#fbe0b0', ground: '#e3b877',
    facts: [
      "A camel's hump stores fat, not water.",
      'A camel can close its nostrils to keep the sand out.',
    ],
  },
  penguin: {
    name: 'Penguin', habitat: 'Antarctica', sky: '#d3eaf8', ground: '#f7fbfd',
    facts: [
      'Penguins cannot fly, but under water they swim so fast it looks like flying.',
      'An emperor penguin dad keeps the egg warm on top of his feet.',
    ],
  },
  beaver: {
    name: 'Beaver', habitat: 'River', sky: '#c7e6ef', ground: '#6fae7a',
    facts: [
      "A beaver's front teeth never stop growing.",
      'Beavers slap their tails on the water to warn their family.',
    ],
  },
  axolotl: {
    name: 'Axolotl', habitat: 'Mountain lake', sky: '#6fc3c9', ground: '#a39a78', water: true,
    facts: [
      'An axolotl can grow back a lost leg.',
      'An axolotl keeps its feathery gills for its whole life.',
    ],
  },
  giraffe: {
    name: 'Giraffe', habitat: 'Acacia grove', sky: '#fde9b5', ground: '#c9b25a',
    facts: [
      'A giraffe has seven neck bones, the same number as you.',
      "A giraffe's tongue is about a foot and a half long.",
    ],
  },
  dolphin: {
    name: 'Dolphin', habitat: 'Open sea', sky: '#63b4e3', ground: '#3d86bd', water: true, lift: true,
    facts: [
      'Dolphins call each other by name with special whistles.',
      'A dolphin sleeps with half of its brain awake.',
    ],
  },
  wolf: {
    name: 'Wolf', habitat: 'Wolf country', sky: '#d6e4ee', ground: '#8fb58a',
    facts: [
      'Wolves live in families called packs.',
      "A wolf's howl can be heard from miles away.",
    ],
  },
  otter: {
    name: 'Sea otter', habitat: 'Kelp coast', sky: '#bfe6ee', ground: '#6fb7a8',
    facts: [
      'A sea otter keeps a favorite rock in a pocket of skin under its arm.',
      'Sea otters hold paws while they sleep so they do not drift apart.',
    ],
  },
  whale: {
    name: 'Humpback whale', habitat: 'Deep sea', sky: '#4f9fd0', ground: '#2f6f9f', water: true, lift: true,
    facts: [
      'Humpback whales sing songs that go on for hours.',
      "A humpback whale's song can travel for miles under water.",
    ],
  },
  butterfly: {
    name: 'Monarch butterfly', habitat: 'Meadow', sky: '#c8e8f8', ground: '#9ccc65', lift: true,
    facts: [
      'Monarch butterflies fly thousands of miles to stay warm for the winter.',
      'A butterfly tastes with its feet.',
    ],
  },
}
