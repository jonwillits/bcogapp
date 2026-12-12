import { lazy, type ComponentType } from 'react'

/** How a scene is meant to be used (see APP_DESIGN "the two modes"). */
export type SceneMode = 'demo' | 'lab' | 'both'

/** Build status of a scene, mirroring the LAB_IDEAS legend. */
export type SceneStatus = 'idea' | 'spec' | 'building' | 'done'

/**
 * A course module. The canonical list and titles come from
 * `intro_to_bcs/README.md` — the app never invents module names
 * (see APP_DEVELOPMENT_PROCESS.md "How the app maps to the course").
 * Module 0 (Course Overview) is omitted: it has no demos.
 */
export interface CourseModule {
  module: number
  title: string
}

export const MODULES: CourseModule[] = [
  { module: 1, title: 'Mind and Brain' },
  { module: 2, title: 'Comparative Approaches' },
  { module: 3, title: 'Neurons and Neural Communication' },
  { module: 4, title: 'Neural Circuits, Affect, & Valence' },
  { module: 5, title: 'Learning and Plasticity' },
  { module: 6, title: 'Vertebrate Neural Architecture' },
  { module: 7, title: 'Pattern Recognition' },
  { module: 8, title: 'Perception and Action' },
  { module: 9, title: 'Spatial Cognition' },
  { module: 10, title: 'Memory, Imagination, and Generative Models' },
  { module: 11, title: 'Social Cognition' },
  { module: 12, title: 'Planning and Decision-making' },
  { module: 13, title: 'Language' },
  { module: 14, title: 'Symbolic Cognition' },
  { module: 15, title: 'Culture and Cognition' },
]

/**
 * Where a scene's lab text comes from. The **course repo is the single source
 * of truth** — the app fetches the handout markdown at runtime rather than
 * keeping a copy, so editing `intro_to_bcs` updates the app with no redeploy.
 * If the fetch fails (offline first-visit, file moved/renamed), the lab pane
 * degrades to an "info not available" message plus a link to `sourceUrl`.
 */
export interface LabSource {
  /** Raw markdown URL; also the base for resolving relative links/images. */
  rawUrl: string
  /** Human-viewable handout on GitHub (used by the fallback + a footer link). */
  sourceUrl: string
  /** The report doc students fill in and submit. */
  reportUrl?: string
  reportLabel?: string
  /**
   * What to say if the handout cannot be fetched because it has not been
   * written yet. Without it a failed fetch offers a link to `sourceUrl`,
   * which for a handout that does not exist is a dead one.
   */
  notYet?: string
}

/**
 * One interactive scene the app can open. Each scene folder
 * (src/scenes/mNN_<slug>/) exports a component registered below.
 */
export interface SceneManifest {
  /** Hash route, e.g. 'm01-vehicles' → opened at #/m01-vehicles */
  route: string
  /** Module number, matching MODULES / the intro_to_bcs folder. */
  module: number
  title: string
  /** One-line description shown on the scene-picker card. */
  blurb: string
  mode: SceneMode
  status: SceneStatus
  /** The React component that renders the scene. */
  Component: ComponentType
  /** Lab instructions shown in the in-app lab pane, if this scene has a lab. */
  lab?: LabSource
}

const INTRO_RAW =
  'https://raw.githubusercontent.com/jonwillits/intro_to_bcs/master'
const INTRO_BLOB = 'https://github.com/jonwillits/intro_to_bcs/blob/master'

// Scenes are lazy-loaded so Three.js/r3f stay out of the home-screen bundle
// and only load when a scene is opened.
const VehiclesScene = lazy(() => import('./m01_vehicles/VehiclesScene'))
const EvolutionScene = lazy(() => import('./m02_evolution/EvolutionScene'))
const NeuronScene = lazy(() => import('./m03_neuron/NeuronScene'))
const BilaterianScene = lazy(() => import('./m04_bilaterian/BilaterianScene'))
const LearningScene = lazy(() => import('./m05_learning/LearningScene'))
const BrainScene = lazy(() => import('./m06_brain/BrainScene'))
const FishScene = lazy(() => import('./m07_fish/FishScene'))
const ObjectsScene = lazy(() => import('./m08_objects/ObjectsScene'))
const RatScene = lazy(() => import('./m09_rat/RatScene'))
const MemoryScene = lazy(() => import('./m10_memory/MemoryScene'))
const SocialScene = lazy(() => import('./m11_social/SocialScene'))
const PlanningScene = lazy(() => import('./m12_planning/PlanningScene'))
const LanguageScene = lazy(() => import('./m13_language/LanguageScene'))

/**
 * Registered, runnable scenes. Order here is the order shown within a module.
 */
export const scenes: SceneManifest[] = [
  {
    route: 'm01-vehicles',
    module: 1,
    title: 'Braitenberg Vehicles',
    blurb:
      'Wire two sensors to two actuators and watch approach/avoid behavior emerge. The first stage of the evolving-creature engine.',
    mode: 'both',
    status: 'done',
    Component: VehiclesScene,
    lab: {
      rawUrl: `${INTRO_RAW}/mind_and_brain/levels_of_analysis_lab/vehicles_lab.md`,
      sourceUrl: `${INTRO_BLOB}/mind_and_brain/levels_of_analysis_lab/vehicles_lab.md`,
      reportUrl: `${INTRO_BLOB}/mind_and_brain/levels_of_analysis_lab/vehicles_lab_report.docx`,
      reportLabel: 'Lab 1 report (.docx)',
    },
  },
  {
    route: 'm02-evolution',
    module: 2,
    title: 'Evolving Vehicles',
    blurb:
      'The Lab 1 vehicles, now with a genome they inherit and mutate. Watch a population adapt, take the process apart, then work out why two evolved populations are alike.',
    mode: 'both',
    status: 'done',
    Component: EvolutionScene,
    lab: {
      rawUrl: `${INTRO_RAW}/comparative_approaches/evolution_lab/evolution_lab.md`,
      sourceUrl: `${INTRO_BLOB}/comparative_approaches/evolution_lab/evolution_lab.md`,
      reportUrl: `${INTRO_BLOB}/comparative_approaches/evolution_lab/evolution_lab_report.docx`,
      reportLabel: 'Lab 2 report (.docx)',
    },
  },
  {
    route: 'm03-neuron',
    module: 3,
    title: 'The Neuron',
    blurb:
      'The Lab 1 vehicle with a real neuron inside its connection — shown three ways, at three time scales, as one cell. Then four sick vehicles to diagnose.',
    mode: 'both',
    status: 'done',
    Component: NeuronScene,
    lab: {
      rawUrl: `${INTRO_RAW}/neurons_and_neural_communication/neuron_lab/neuron_lab.md`,
      sourceUrl: `${INTRO_BLOB}/neurons_and_neural_communication/neuron_lab/neuron_lab.md`,
      reportUrl: `${INTRO_BLOB}/neurons_and_neural_communication/neuron_lab/neuron_lab_report.docx`,
      reportLabel: 'Lab 3 report (.docx)',
    },
  },
  {
    route: 'm04-bilaterian',
    module: 4,
    title: 'The Bilaterian',
    blurb:
      'The vehicle becomes a nematode-like early bilaterian with a layered nervous system. Set its weights by hand until it satisfies a truth table, then work out whether another animal’s odd behavior came from its wiring or its chemistry. The second stage of the evolving-creature engine.',
    mode: 'both',
    status: 'done',
    Component: BilaterianScene,
    lab: {
      rawUrl: `${INTRO_RAW}/neural_circuits_affect_and_valence/bilaterian_lab/bilaterian_lab.md`,
      sourceUrl: `${INTRO_BLOB}/neural_circuits_affect_and_valence/bilaterian_lab/bilaterian_lab.md`,
      reportUrl: `${INTRO_BLOB}/neural_circuits_affect_and_valence/bilaterian_lab/bilaterian_lab_report.docx`,
      reportLabel: 'Lab 4 report (.docx)',
    },
  },
  {
    route: 'm05-learning',
    module: 5,
    title: 'Learning',
    blurb:
      'Lab 4’s animal in Lab 4’s dish, with one thing added: the weights can now change by themselves. Hand them over to a rule, find out why that alone does not fix the animal, and then choose what a weight change is allowed to depend on. The same stage of the evolving-creature engine, configured to learn.',
    mode: 'both',
    status: 'done',
    Component: LearningScene,
    // The handout was written from the built scene and landed 2026-09-21.
    // `notYet` stays as the message for a failed fetch, since the fallback
    // for a handout that exists is Lab 4's, with a link to sourceUrl.
    lab: {
      rawUrl: `${INTRO_RAW}/learning_and_plasticity/learning_lab/learning_lab.md`,
      sourceUrl: `${INTRO_BLOB}/learning_and_plasticity/learning_lab/learning_lab.md`,
      reportUrl: `${INTRO_BLOB}/learning_and_plasticity/learning_lab/learning_lab_report.docx`,
      reportLabel: 'Lab 5 report (.docx)',
    },
  },
  {
    route: 'm06-brain',
    module: 6,
    title: 'One Plan, Many Brains',
    blurb:
      'Lab 6. A satellite scene with no creature in it: identify real brains from photographs, take a stylized vertebrate brain apart, place its parts on the tree, then run experiments on a generic mammal and find out that knowing where something happens is not the same as explaining it.',
    mode: 'both',
    status: 'done',
    Component: BrainScene,
    // The handout is written after the build and Jon's walk-through, so the
    // fetch fails until it lands; `notYet` is what a student reads meanwhile.
    lab: {
      rawUrl: `${INTRO_RAW}/vertebrate_neural_architecture/brain_lab/brain_lab.md`,
      sourceUrl: `${INTRO_BLOB}/vertebrate_neural_architecture/brain_lab/brain_lab.md`,
      reportUrl: `${INTRO_BLOB}/vertebrate_neural_architecture/brain_lab/brain_lab_report.docx`,
      reportLabel: 'Lab 6 report (.docx)',
      notYet:
        'The Lab 6 handout has not been posted yet. When it is, it will appear here without a reload of the app. Until then the scene itself is open to explore.',
    },
  },
  {
    route: 'm07-fish',
    module: 7,
    title: 'The Smell of an Eel',
    blurb:
      'Lab 7. The animal becomes a fish, holding its place in a murky stream while smells drift down to it. Draw one line between an eel and a harmless sucker, find out whether a fish is jumpy or blind, and then give its network the hidden layer that Labs 4 and 5 did not allow. The third stage of the evolving-creature engine.',
    mode: 'both',
    status: 'done',
    Component: FishScene,
    // The handout was written after the build and Jon's walk-through, from the
    // as-built notes; the notYet line shows only if the fetch fails.
    lab: {
      rawUrl: `${INTRO_RAW}/pattern_recognition/fish_lab/fish_lab.md`,
      sourceUrl: `${INTRO_BLOB}/pattern_recognition/fish_lab/fish_lab.md`,
      notYet:
        'The Lab 7 handout has not been posted yet. When it is, it will appear here without a reload of the app. Until then the scene itself is open to explore.',
    },
  },
  {
    route: 'm08-objects',
    module: 8,
    title: 'Does It Fail Where We Fail?',
    blurb:
      'Lab 8. A satellite scene with no creature in it, and the first that runs trained deep networks in the browser: take each test yourself, then watch a network take it on the same images. Drawings through a stack of convolution and pooling, two kinds of contour deletion, learned views of a shoe, and two kinds of noise.',
    mode: 'both',
    status: 'done',
    Component: ObjectsScene,
    // The handout was written after the build and Jon's walk-through, from the
    // as-built notes; the notYet line shows only if the fetch fails.
    lab: {
      rawUrl: `${INTRO_RAW}/perception_and_action/object_lab/object_lab.md`,
      sourceUrl: `${INTRO_BLOB}/perception_and_action/object_lab/object_lab.md`,
      reportUrl: `${INTRO_BLOB}/perception_and_action/object_lab/object_lab_report.docx`,
      reportLabel: 'Lab 8 report (.docx)',
      notYet:
        'The Lab 8 handout has not been posted yet. When it is, it will appear here without a reload of the app. Until then the scene itself is open to explore.',
    },
  },
  {
    route: 'm09-rat',
    module: 9,
    title: 'The Way Home',
    blurb:
      'Lab 9. The animal becomes a small mammal on the forest floor at night, and for the first time you move through a 3D world rather than looking into one. Find the nest in the dark and by moonlight, run a plus maze, a water maze and Tolman’s radiating paths on rats that each rely on one kind of knowledge, then be the rat while simulated head-direction, place, grid and border cells fire beside the view. The fourth stage of the evolving-creature engine.',
    mode: 'both',
    status: 'done',
    Component: RatScene,
    // The handout was written after the build and Jon's walk-through, from the
    // as-built notes; the notYet line shows only if the fetch fails.
    lab: {
      rawUrl: `${INTRO_RAW}/spatial_cognition/way_home_lab/way_home_lab.md`,
      sourceUrl: `${INTRO_BLOB}/spatial_cognition/way_home_lab/way_home_lab.md`,
      notYet:
        'The Lab 9 handout has not been posted yet. When it is, it will appear here without a reload of the app. Until then the scene itself is open to explore.',
    },
  },
  {
    route: 'm10-memory',
    module: 10,
    title: 'What Happened Last Night',
    blurb:
      'Lab 10. First you are the subject: lists of words, two ways to study, and a room you will be asked about. Then you are the small mammal of Lab 9, foraging at the same logs over six nights, where what is usually true is not what is true tonight. Then you look inside programs that forage on your own nights: a tendency, a fast store, and a slow learner. The fifth stage of the evolving-creature engine.',
    mode: 'both',
    status: 'done',
    Component: MemoryScene,
    // The handout was written after the build and Jon's walk-through, from the
    // as-built notes; the notYet line shows only if the fetch fails.
    lab: {
      rawUrl: `${INTRO_RAW}/memory_and_generative_models/last_night_lab/last_night_lab.md`,
      sourceUrl: `${INTRO_BLOB}/memory_and_generative_models/last_night_lab/last_night_lab.md`,
      notYet:
        'The Lab 10 handout has not been posted yet. When it is, it will appear here without a reload of the app. Until then the scene itself is open to explore.',
    },
  },
  {
    route: 'm11-social',
    module: 11,
    title: 'Living Among Others',
    blurb:
      'Lab 11. Play the repeated Prisoner’s Dilemma against six hidden partners, then run tournaments, a rule that predicts its partners, and a grid where no rule stays on top. Describe films of moving shapes and judge where a dot is heading. Test five hidden chimpanzees in an arena. Judge the members of two groups. Then be a macaque at a table, with two of its premotor cells on screen. The sixth stage of the creature spine, and the first with hands.',
    mode: 'both',
    status: 'done',
    Component: SocialScene,
    // The handout was written 2026-11-04, after the build and Jon's
    // walk-through, from the as-built notes; the notYet line shows only if the
    // fetch fails.
    lab: {
      rawUrl: `${INTRO_RAW}/social_cognition/among_others_lab/among_others_lab.md`,
      sourceUrl: `${INTRO_BLOB}/social_cognition/among_others_lab/among_others_lab.md`,
      notYet:
        'The Lab 11 handout has not been posted yet. When it is, it will appear here without a reload of the app. Until then the scene itself is open to explore.',
    },
  },
  {
    route: 'm12-planning',
    module: 12,
    title: 'Intelligence and Thinking Ahead',
    blurb:
      'Lab 12. Choose among hypothetical gambles and delays, and wait at two dispensers. Solve the Tower of Hanoi and see your own path on the graph of every arrangement, run five procedures on the puzzle, and pay a point for every look ahead through trees of hidden numbers. Control a Homo erectus-like hominin through two days on a range, then diagnose five hidden hominins with a chain of six tests. Grow corn in four trays and compute heritability. The seventh stage of the creature spine.',
    mode: 'both',
    status: 'done',
    Component: PlanningScene,
    // The handout was written 2026-11-11, after the build and Jon's
    // walk-through, from the as-built notes; the notYet line shows only if the
    // fetch fails.
    lab: {
      rawUrl: `${INTRO_RAW}/planning_and_decisionmaking/thinking_ahead_lab/thinking_ahead_lab.md`,
      sourceUrl: `${INTRO_BLOB}/planning_and_decisionmaking/thinking_ahead_lab/thinking_ahead_lab.md`,
      notYet:
        'The Lab 12 handout has not been posted yet. When it is, it will appear here without a reload of the app. Until then the scene itself is open to explore.',
    },
  },
  {
    route: 'm13-language',
    module: 13,
    title: 'Sounds, Words, and Predictions',
    blurb:
      'Lab 13. No creature and no 3D world: you are the listener, the learner, and the experimenter. Read spectrograms, label synthetic syllables, and train a small network to label them. Hear a made-up language with no pauses, find its words on a board, and run three programs that find words in their own ways. Learn what new words refer to from ambiguous scenes, and run two models on your own choices. Then look inside a count model, a simple recurrent network, and a transformer trained on one small corpus.',
    mode: 'both',
    status: 'done',
    Component: LanguageScene,
    // The handout was written 2026-11-23, after the build and Jon's
    // walk-through, from the as-built notes; the notYet line shows only if the
    // fetch fails.
    lab: {
      rawUrl: `${INTRO_RAW}/language/sounds_words_lab/sounds_words_lab.md`,
      sourceUrl: `${INTRO_BLOB}/language/sounds_words_lab/sounds_words_lab.md`,
      notYet:
        'The Lab 13 handout has not been posted yet. When it is, it will appear here without a reload of the app. Until then the scene itself is open to explore.',
    },
  },
]

/**
 * Planned demos, shown as muted cards under their module. A module may have
 * several. Source: docs/LAB_IDEAS.md. Remove an entry once its scene is built
 * and registered in `scenes` above.
 */
export interface PlannedScene {
  module: number
  title: string
  idea: string
}

export const plannedScenes: PlannedScene[] = [
  {
    module: 14,
    title: 'Symbols vs. Statistics',
    idea: 'Transition probabilities vs. rules: FSA / push-down automata / Turing machines, then SRNs and transformers.',
  },
]
