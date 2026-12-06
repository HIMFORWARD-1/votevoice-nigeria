export type Shares = [number, number, number];

export type RoundCall =
  | { kind: "win"; leader: 0 | 1 | 2; states: number }
  | { kind: "spread"; leader: 0 | 1 | 2; states: number }
  | { kind: "tie" };

export function setShare(shares: Shares, index: 0 | 1 | 2, value: number): Shares {
  const next = Math.max(0, Math.min(100, Math.round(value)));
  const others = ([0, 1, 2] as const).filter((item) => item !== index);
  const remain = 100 - next;
  const base = shares[others[0]] + shares[others[1]];
  let first = base === 0 ? Math.floor(remain / 2) : Math.round((remain * shares[others[0]]) / base);
  if (first < 0) first = 0;
  if (first > remain) first = remain;
  const out: Shares = [0, 0, 0];
  out[index] = next;
  out[others[0]] = first;
  out[others[1]] = remain - first;
  return out;
}

export function firstRound(votes: Shares, states: Shares): RoundCall {
  const top = Math.max(...votes);
  const leaders = votes.flatMap((vote, index) => (vote === top ? [index as 0 | 1 | 2] : []));
  if (leaders.length !== 1) return { kind: "tie" };
  const leader = leaders[0];
  if (states[leader] >= 25) return { kind: "win", leader, states: states[leader] };
  return { kind: "spread", leader, states: states[leader] };
}
