(() => {
 
  let dead = 0;
  let lost = 0;

  const deadEl = document.getElementById('dead');
  const lostEl = document.getElementById('lost');

  const getHole = index => document.getElementById(`hole${index}`);

  const updateStatus = () => {
    deadEl.textContent = dead;
    lostEl.textContent = lost;
  };

  const resetGame = () => {
    dead = 0;
    lost = 0;
    updateStatus();
  };

  for (let i = 1; i <= 9; i++) {
    const hole = getHole(i);

    hole.addEventListener('click', () => {
      if (hole.classList.contains('hole_has-mole')) {
        dead++;
        updateStatus();

        if (dead >= 10) {
          alert('Победа! Вы убили 10 кротов.');
          resetGame();
        }
      } else {
        lost++;
        updateStatus();
        if (lost >= 5) {
          alert('Поражение! Вы промахнулись 5 раз.');
          resetGame();
        }
      }
    });
  }
})();