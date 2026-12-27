/**
 * On-call framing for "fix" challenges: the page you get, and a root-cause question to answer before fixing.
 * `options[0]` is always the correct answer; the UI shuffles them deterministically.
 */
export interface Incident {
  page: string;
  options: [string, string, string, string];
  why: string;
}

export const INCIDENTS: Record<string, Incident> = {
  "login-shares-a-database": {
    page: "Alert: logins failing; shared database overloaded by settings updates",
    options: [
      "Settings updates overload the database that login also depends on",
      "Too many people forgot their password",
      "The login service has too few servers",
      "The load balancer sends logins to the wrong place",
    ],
    why: "1,800 settings updates a second go to one SQL primary that can take 1,000. Login shares that database, so it fails too. Give settings their own.",
  },
  "backlog-after-the-fix": {
    page: "Alert: waiting jobs growing by 3,200 a second",
    options: [
      "Jobs arrive faster than the workers can finish them, so the line keeps growing",
      "The queue is losing jobs",
      "Customers stopped sending requests",
      "The load balancer is too small",
    ],
    why: "7,200 jobs a second come in and 4,000 are finished. Add workers, then make room in the database they write to, or the backlog just moves there.",
  },
  "helper-that-broke-everything": {
    page: "Alert: chat is down since the new monitoring tool was turned on",
    options: [
      "Reports from every server overload the control database that the chat also needs",
      "The chat got more users than usual",
      "The cache is too small for the chat",
      "The reports contain too much text",
    ],
    why: "5,000 reports a second go straight to a database that can take 1,000 writes. Reports can wait, so put them in a queue with their own workers and storage.",
  },
  "cache-that-kept-forgetting": {
    page: "Alert: settings database overloaded; cache hits fell from 90% to about 60%",
    options: [
      "The cache drops items after 5 seconds, so the same reads keep going back to the database",
      "The cache is too small to hold the settings",
      "There are too few web servers",
      "Writes are overloading the database",
    ],
    why: "Nearly every read is for the same few settings, so a cache should answer about 90% of them. With a 5-second expiry it can't. Keep items longer and the database recovers.",
  },
  "ad-that-worked-too-well": {
    page: "Alert: 70% of visitors get an error since the TV ad started",
    options: [
      "The web servers send the same landing page to everyone, and there are far too few of them for that",
      "The customers database can't store sign-ups fast enough",
      "The load balancers are full",
      "The QR code points to the wrong page",
    ],
    why: "90% of requests are for files that never change. A CDN hands those out, and the web servers are left with the sign-ups they can easily handle.",
  },
  "fifty-times-the-players": {
    page: "Alert: 90% of players can't log in; traffic is 50 times the plan",
    options: [
      "One game server and one SQL primary are carrying a load meant for many machines",
      "Players have slow phones",
      "Only the load balancer is too small",
      "The game needs a CDN for its map",
    ],
    why: "The game server fails first, and the database is right behind it: 4,000 writes a second is too many for one SQL primary. Both have to grow.",
  },
  "first-monday-back": {
    page: "Alert: messages failing since 7:00; web servers stuck at the limit of 6",
    options: [
      "The network hub is full, and automatic scaling stops at 6 web servers when 14 are needed",
      "The messages database is out of space",
      "The cache was emptied over the holidays",
      "Users are sending larger messages",
    ],
    why: "Two limits in a row: 10,000 requests a second at the hub, then 9,000 at the web servers. Raising only one just moves the problem to the other.",
  },
  "overloaded-database": {
    page: "Alert: error rate > 75% on /products for 5 minutes",
    options: [
      "The SQL database is overloaded by repeated reads of the same hot items",
      "The app servers are out of capacity",
      "The load balancer is dropping connections",
      "Writes are racing without a lock",
    ],
    why: "5,000 reads/s hit a database that handles about 1,000. Most of them are for a few hot items, so a cache in front of it absorbs the bulk of that load.",
  },
  "single-point-of-failure": {
    page: "Alert: app down for 4 minutes during a kernel patch",
    options: [
      "There is only one app server, so restarting it takes the whole product down",
      "The database ran out of capacity during the patch",
      "Traffic spiked past capacity after the reboot",
      "The cache was cold after the reboot",
    ],
    why: "Utilization was fine; redundancy wasn't. With one app server, any restart is an outage. Two or more behind a load balancer survive losing one.",
  },
  "cloud-bill-shock": {
    page: "ALERT: monthly spend $3,800 for ~1,200 req/s",
    options: [
      "Components are heavily over-provisioned, and some carry no traffic at all",
      "Traffic grew 3× and genuinely needs the capacity",
      "The database needs more replicas to stay up",
      "The cloud provider raised its prices",
    ],
    why: "Every incident was 'fixed' by adding more of everything. Size each tier to its real load with headroom, keep two of anything critical, and delete what serves nothing.",
  },
  "flash-sale-checkout": {
    page: "Alert: checkout error rate > 50% since the midnight drop",
    options: [
      "Every write lands on the single Postgres primary, which commits ~1,000 writes/s",
      "The read replicas are overwhelmed by browsing traffic",
      "The load balancer can't handle 8,000 req/s",
      "The CDN is serving stale product pages",
    ],
    why: "Read replicas only help reads. 3,200 writes/s need to be absorbed by a queue and processed by workers (or a database built for writes), not sent straight to one primary.",
  },
  "image-heavy-homepage": {
    page: "Alert: p99 latency > 2s on the homepage; search and bookings failing",
    options: [
      "Static images and assets are served by the app servers instead of a CDN",
      "The database is overloaded by search queries",
      "There are too few load balancers",
      "The search index is missing",
    ],
    why: "70% of requests are static files. A CDN serves them from the edge, freeing the app tier for the dynamic requests that matter.",
  },
  "double-booked-seats": {
    page: "TICKET: two customers hold tickets for the same seat (×37 tonight)",
    options: [
      "Concurrent bookings race between 'is it free?' and the write: there is no lock",
      "The database is overloaded and loses writes",
      "The cache serves stale seat maps",
      "The load balancer sends duplicate requests",
    ],
    why: "Nothing errors; it's a race. Take a lock (Redis lock or ZooKeeper) around check-then-write, and run the lock service redundantly so it isn't a new single point of failure.",
  },
  "lost-quorum": {
    page: "Alert: 100% of trip assignments failing after zk-2 restarted",
    options: [
      "A 2-node ZooKeeper ensemble loses its majority when one node goes down",
      "The app servers are out of capacity",
      "The database ran out of connections",
      "Drivers' phones lost connectivity",
    ],
    why: "ZooKeeper needs a majority to grant locks. With 2 nodes, losing one leaves 1 of 2: no majority. Three nodes tolerate one failure.",
  },
  "write-storm": {
    page: "Alert: ingest error rate high despite 3 new read replicas",
    options: [
      "90% of traffic is writes, and they all land on one primary; replicas only serve reads",
      "Reads are overloading the replicas",
      "The app servers can't parse device payloads",
      "The cache is too small",
    ],
    why: "Replicas copy the primary; they don't take writes. Use a write-optimized store or buffer writes through a queue, and drop the replicas you don't need.",
  },
  "choked-front-door": {
    page: "Alert: ~30% of API calls rejected at the edge (HTTP 503)",
    options: [
      "The single API Gateway tops out at 10,000 req/s and is a single point of failure",
      "The database is overloaded",
      "The app servers are under-provisioned",
      "The cache hit ratio is too low",
    ],
    why: "Everything behind it was scaled; the front door wasn't. Run several gateway replicas (or a bigger gateway) so it carries 14,000 req/s and survives losing one.",
  },
  "cache-that-didnt-help": {
    page: "Alert: database overloaded; cache hit ratio 33% after adding Redis",
    options: [
      "Reads have no hot keys, so a cache can't absorb them; the database needs read capacity",
      "The cache is too small; it needs more memory",
      "The app servers bypass the cache",
      "Writes invalidate the cache constantly",
    ],
    why: "Caches work when many reads share a few keys. Here every read is for a different document, so most miss. Read replicas add capacity that actually helps, and removing the useless cache pays for them.",
  },
  "inbox-never-drains": {
    page: "Alert: message delivery lag growing; queue backlog +2,800 msg/s",
    options: [
      "One worker processes 2,000 msg/s but about 4,800 msg/s arrive",
      "The API can't enqueue fast enough",
      "The database is out of disk",
      "The queue is dropping messages",
    ],
    why: "Consumers must outrun producers, or lag grows forever. Add workers until they process more than the arrival rate, with headroom.",
  },
  "photo-sharing-launch": {
    page: "Alert: p99 > 3s and error rate 40% after launch",
    options: [
      "Images flow through the app tier, and every read and upload hits one SQL database",
      "Only the database is too small",
      "DNS is misconfigured",
      "There are too many load balancers",
    ],
    why: "Serve images from a CDN backed by object storage, cache feed reads, and move uploads onto a queue. Each tier then carries only the work it's good at.",
  },
  "concert-ticket-drop": {
    page: "Alert: oversold seats and 40% of fans dropped at on-sale",
    options: [
      "Undersized stack, no lock on contended purchases, and every purchase hits one SQL primary",
      "The CDN can't serve the seat map",
      "The payment provider is down",
      "There are too many cache replicas",
    ],
    why: "Three problems at once: scale the stateless tiers, cache availability reads, lock contended purchases with a fast lock service, and keep writes off a single primary.",
  },
  "missing-index": {
    page: "Alert: p99 > 4s on 'My orders'; database CPU at 100%",
    options: [
      "The query scans all 80M rows: there is no index on customer_id",
      "There are too few read replicas",
      "The app servers are slow",
      "The cache is too small",
    ],
    why: "Adding replicas copies a slow query. An index on customer_id turns a full scan into a lookup; often you can then drop the extra replicas.",
  },
};

/** Options in a stable, per-challenge order (so the right answer isn't always first). Returns [options, correctIndex]. */
export function shuffledOptions(id: string, inc: Incident): [string[], number] {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const shift = h % 4;
  const opts = inc.options.map((_, i) => inc.options[(i + shift) % 4]);
  return [opts, opts.indexOf(inc.options[0])];
}
