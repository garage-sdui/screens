import { parse } from 'graphql';

export const sdl = /* GraphQL */ `
  extend schema @link(url: "https://specs.apollo.dev/federation/v2.5", import: ["@shareable"])

  scalar JSON

  type Query {
    "A screen: its layout, and the data its own query fetched, for this person."
    screen(id: ID!, params: JSON, ctx: ClientContext!): Screen!
    "The menu for this app and this person, and the screen to start on."
    navigation(ctx: ClientContext!): Navigation!
    me: Me!
  }

  type Mutation {
    "Runs one of a published screen's actions, as the signed-in person."
    runAction(input: RunActionInput!, ctx: ClientContext!): ActionResult!
  }

  "What the app says about itself. The business comes from the token, never from here."
  input ClientContext {
    app: String!
    platform: String!
    rendererVersion: String!
    appVersion: String
    locale: String
    timeZone: String
    "The team components this app was built with. A screen sends their fallbacks for any it lacks. Without it, the renderer version alone decides."
    teamComponents: [String!]
  }

  type Screen {
    id: ID!
    version: Int!
    variant: String
    title: String
    params: JSON!
    "A json-render style spec: root, elements, and starting state. Checked against the screen schema."
    layout: JSON!
    data: JSON
    problems: [DataProblem!]!
    maxAgeSec: Int!
    "How this answer was made: hash, renderer needed, rollout, time taken. For people building screens."
    info: JSON!
  }

  type DataProblem {
    path: String!
    reason: String!
  }

  type Navigation {
    start: ID!
    items: [NavItem!]!
  }
  type NavItem {
    label: String!
    screen: ID!
  }

  type Me {
    sub: ID!
    name: String!
    tenant: String!
    business: String
    role: String!
    permissions: [String!]!
  }

  input RunActionInput {
    screen: ID!
    variant: String
    version: Int!
    action: String!
    input: JSON
    key: ID!
  }
  type ActionResult {
    ok: Boolean!
    message: String
    fieldProblems: [FieldProblem!]!
    navigate: NavTarget
    refresh: Boolean!
  }
  type FieldProblem {
    field: String!
    message: String!
  }
  type NavTarget {
    screen: ID!
    params: JSON
  }
`;

export const typeDefs = parse(sdl);
