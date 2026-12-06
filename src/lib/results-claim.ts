/** Does a message claim that a result is out or that someone has won? Shared by server and browser. */
export function resultsClaim(text: string): boolean {
  const t = text.toLowerCase();
  return (
    /\b(has|have|don|has been|was|is)\s+(won|win|declared|announced)\b/.test(t) ||
    /\b(winner|winning|won the|wins the|leading in|is leading|landslide|final result|results? (are|is) out|official result|collation result|declared (the )?(winner|result))\b/.test(t) ||
    /\b(who won|who go win|who will win|declare (the )?result)\b/.test(t)
  );
}
