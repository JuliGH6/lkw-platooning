// SI-Einheiten, Verbrauch in Litern auf 100 km. Annahmen siehe README.
const Platoon = (() => {
  const rollingForce = 0.0052 * 40000 * 9.81;
  const toLitres = 100000 / (36e6 * 0.40);
  const air = kmh => 0.5 * 1.225 * 5.6 * (kmh / 3.6) ** 2;
  const litres = (factor, kmh = 80) => (rollingForce + air(kmh) * factor) * toLitres;
  const stop = deceleration => (80 / 3.6) ** 2 / (2 * deceleration);

  // Anteil am Luftwiderstand eines einzelnen Fahrzeugs, ab der Spitze.
  const ref = [1, .88, .82, .78, .75]; // 50 m
  const adj = { // 3 m
    2: [.74, .75],
    3: [.74, .55, .64],
    4: [.74, .55, .47, .59],
    5: [.74, .56, .47, .43, .56]
  };
  return { rollingForce, toLitres, air, litres, stop, ref, adj };
})();
if (typeof module !== 'undefined') module.exports = Platoon;
