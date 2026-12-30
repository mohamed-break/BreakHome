/* Prayer times, computed on the TV. Umm al-Qura method: Fajr 18.5 degrees,
   Isha 90 min after Maghrib (120 in Ramadan), Asr shadow factor 1. */
(function (root) {
  var R = Math.PI / 180;
  function sin(d) { return Math.sin(d * R); } function cos(d) { return Math.cos(d * R); }
  function sun(jd) {
    var D = jd - 2451545, g = 357.529 + 0.98560028 * D, q = 280.459 + 0.98564736 * D;
    var L = q + 1.915 * sin(g) + 0.020 * sin(2 * g), e = 23.439 - 0.00000036 * D;
    var ra = Math.atan2(cos(e) * sin(L), cos(L)) / R / 15;
    var eq = q / 15 - ra; eq -= 24 * Math.round(eq / 24);
    return { dec: Math.asin(sin(e) * sin(L)) / R, eq: eq };
  }
  /* dayNum = whole days since 1970-01-01 (local date). Returns minutes after local midnight. */
  function times(dayNum, lat, lng, tz, ramadan) {
    var jd0 = dayNum + 2440587.5 - lng / 360;
    function noon(t) { return 12 - sun(jd0 + t / 24).eq; }
    function hour(alt, guess, dir) {
      var t = guess, i;
      for (i = 0; i < 4; i++) {
        var a = typeof alt === 'function' ? alt(t) : alt, d = sun(jd0 + t / 24).dec;
        var h = Math.acos((sin(a) - sin(lat) * sin(d)) / (cos(lat) * cos(d))) / R / 15;
        t = noon(t) + dir * h;
      }
      return t;
    }
    function asrAlt(t) { return Math.atan(1 / (1 + Math.tan(Math.abs(lat - sun(jd0 + t / 24).dec) * R))) / R; }
    function out(t) { return Math.round((t + tz - lng / 15) * 60); }
    var mag = out(hour(-0.833, 18, 1));
    return [out(hour(-18.5, 5, -1)), out(hour(-0.833, 6, -1)), out(noon(12)), out(hour(asrAlt, 15, 1)), mag, mag + (ramadan ? 120 : 90)];
  }
  /* Sun height in degrees at a local minute of the day (negative = below the horizon). */
  function altitude(dayNum, min, lat, lng, tz) {
    var p = sun(dayNum + 2440587.5 + (min / 60 - tz) / 24), h = 15 * (min / 60 - tz + lng / 15 + p.eq - 12);
    return Math.asin(sin(lat) * sin(p.dec) + cos(lat) * cos(p.dec) * cos(h)) / R;
  }
  root.Prayer = { times: times, altitude: altitude };
})(typeof window !== 'undefined' ? window : module.exports);
