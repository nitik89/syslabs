import type { Challenge } from "@/lib/challenges/types";
import { solutionFor } from "./solutions";
import overloadedDatabase from "./overloaded-database.json";
import singlePointOfFailure from "./single-point-of-failure.json";
import urlShortener from "./url-shortener.json";
import cloudBillShock from "./cloud-bill-shock.json";
import flashSaleCheckout from "./flash-sale-checkout.json";
import imageHeavyHomepage from "./image-heavy-homepage.json";
import liveScoreboard from "./live-scoreboard.json";
import doubleBookedSeats from "./double-booked-seats.json";
import lostQuorum from "./lost-quorum.json";
import writeStorm from "./write-storm.json";
import chokedFrontDoor from "./choked-front-door.json";
import cacheThatDidntHelp from "./cache-that-didnt-help.json";
import inboxNeverDrains from "./inbox-never-drains.json";
import photoSharingLaunch from "./photo-sharing-launch.json";
import concertTicketDrop from "./concert-ticket-drop.json";
import missingIndex from "./missing-index.json";
import cacheThatKeptForgetting from "./cache-that-kept-forgetting.json";
import adThatWorkedTooWell from "./ad-that-worked-too-well.json";
import fiftyTimesThePlayers from "./fifty-times-the-players.json";
import firstMondayBack from "./first-monday-back.json";
import loginSharesADatabase from "./login-shares-a-database.json";
import backlogAfterTheFix from "./backlog-after-the-fix.json";
import helperThatBrokeEverything from "./helper-that-broke-everything.json";

/**
 * Challenges are plain JSON so new ones can be added without code changes:
 * drop a file in this folder and add it to the list below. Shape is validated in challenges.test.ts.
 */
export const CHALLENGES: Challenge[] = ([
  overloadedDatabase,
  singlePointOfFailure,
  urlShortener,
  cloudBillShock,
  flashSaleCheckout,
  imageHeavyHomepage,
  liveScoreboard,
  doubleBookedSeats,
  lostQuorum,
  writeStorm,
  chokedFrontDoor,
  cacheThatDidntHelp,
  inboxNeverDrains,
  photoSharingLaunch,
  concertTicketDrop,
  missingIndex,
  cacheThatKeptForgetting,
  adThatWorkedTooWell,
  fiftyTimesThePlayers,
  firstMondayBack,
  loginSharesADatabase,
  backlogAfterTheFix,
  helperThatBrokeEverything,
] as unknown as Challenge[])
  .map((c) => ({ ...c, reference: c.reference ?? solutionFor(c.id) }))
  .sort((a, b) => a.order - b.order);

export function getChallenge(id: string): Challenge | undefined {
  return CHALLENGES.find((c) => c.id === id);
}

/** Where a challenge or build problem lives in the app. */
export function problemPath(c: { id: string; mode?: "fix" | "build" }): string {
  return c.mode === "build" ? `/build/${c.id}` : `/challenges/${c.id}`;
}
