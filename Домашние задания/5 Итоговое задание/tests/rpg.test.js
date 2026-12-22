const {
  Weapon,
  Arm,
  Bow,
  Sword,
  Knife,
  Staff,
  LongBow,
  Axe,
  StormStaff,
  Player,
  Warrior,
  Archer,
  Mage,
  Dwarf,
  Crossbowman,
  Demiurge,
  play
} = require('../rpg');

describe('Weapon', () => {
  test('takeDamage уменьшает durability и не опускает ниже 0', () => {
    const weapon = new Weapon('Старый меч', 20, 10, 1);

    weapon.takeDamage(5);
    expect(weapon.durability).toBe(5);

    weapon.takeDamage(50);
    expect(weapon.durability).toBe(0);
  });

  test('getDamage возвращает attack, attack / 2 или 0', () => {
    const bow = new Bow();

    expect(bow.getDamage()).toBe(10);

    bow.takeDamage(100);
    expect(bow.getDamage()).toBe(10);

    bow.takeDamage(50);
    expect(bow.getDamage()).toBe(5);

    bow.takeDamage(150);
    expect(bow.getDamage()).toBe(0);
  });

  test('isBroken возвращает true при durability = 0', () => {
    const sword = new Sword();
    expect(sword.isBroken()).toBe(false);

    sword.takeDamage(500);
    expect(sword.isBroken()).toBe(true);
  });

  test('Arm имеет durability Infinity', () => {
    const arm = new Arm();

    expect(arm.name).toBe('Рука');
    expect(arm.attack).toBe(1);
    expect(arm.durability).toBe(Infinity);
    expect(arm.range).toBe(1);

    arm.takeDamage(20);
    expect(arm.durability).toBe(Infinity);
  });

  test('улучшенное оружие имеет нужные характеристики', () => {
    const longBow = new LongBow();
    expect(longBow.name).toBe('Длинный лук');
    expect(longBow.attack).toBe(15);
    expect(longBow.range).toBe(4);

    const axe = new Axe();
    expect(axe.name).toBe('Секира');
    expect(axe.attack).toBe(27);
    expect(axe.durability).toBe(800);

    const stormStaff = new StormStaff();
    expect(stormStaff.name).toBe('Посох Бури');
    expect(stormStaff.attack).toBe(10);
    expect(stormStaff.range).toBe(3);
  });
});

describe('Player', () => {
  beforeEach(() => {
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('базовые свойства игрока', () => {
    const player = new Player(10, 'Бэтмен');

    expect(player.life).toBe(100);
    expect(player.magic).toBe(20);
    expect(player.speed).toBe(1);
    expect(player.attack).toBe(10);
    expect(player.agility).toBe(5);
    expect(player.luck).toBe(10);
    expect(player.description).toBe('Игрок');
    expect(player.weapon).toBeInstanceOf(Arm);
    expect(player.position).toBe(10);
    expect(player.name).toBe('Бэтмен');
  });

  test('getLuck считает коэффициент', () => {
    const player = new Player(10, 'Бэтмен');
    // (50 + 10) / 100 = 0.6
    expect(player.getLuck()).toBe(0.6);
  });

  test('getDamage учитывает distance и range', () => {
    const player = new Player(10, 'Человек паук');

    // (10 + 1) * 0.6 / 1 = 6.6
    expect(player.getDamage(1)).toBeCloseTo(6.6);

    // Рука не достаёт
    expect(player.getDamage(2)).toBe(0);
  });

  test('takeDamage и isDead', () => {
    const player = new Player(10, 'Хоббит');

    player.takeDamage(10);
    expect(player.life).toBe(90);

    player.takeDamage(80);
    expect(player.life).toBe(10);

    player.takeDamage(90);
    expect(player.life).toBe(0);
    expect(player.isDead()).toBe(true);
  });

  test('moveLeft / moveRight / move', () => {
    const player = new Warrior(6, 'Алёша Попович');

    player.moveLeft(5);
    expect(player.position).toBe(4);

    player.moveRight(2);
    expect(player.position).toBe(6);

    player.moveRight(1);
    expect(player.position).toBe(7);

    player.move(-1);
    expect(player.position).toBe(6);
  });

  test('isAttackBlocked', () => {
    jest.restoreAllMocks();
    jest.spyOn(Math, 'random').mockReturnValue(0.95);

    const player = new Player(0, 'Игрок');
    // getLuck = (95 + 10) / 100 = 1.05 > (100 - 10) / 100 = 0.9
    expect(player.isAttackBlocked()).toBe(true);
  });

  test('dodged', () => {
    jest.restoreAllMocks();
    jest.spyOn(Math, 'random').mockReturnValue(0.9);

    const player = new Player(0, 'Игрок');
    // getLuck = 1.0 > (100 - 5 - 1 * 3) / 100 = 0.92
    expect(player.dodged()).toBe(true);
  });

  test('takeAttack: блок уменьшает прочность оружия', () => {
    jest.restoreAllMocks();
    jest.spyOn(Math, 'random').mockReturnValue(0.99);

    const player = new Warrior(0, 'Воин');
    const lifeBefore = player.life;
    const durabilityBefore = player.weapon.durability;

    player.takeAttack(20);

    expect(player.life).toBe(lifeBefore);
    expect(player.weapon.durability).toBe(durabilityBefore - 20);
  });

  test('takeAttack: уклонение не наносит урон', () => {
    jest.restoreAllMocks();
    // getLuck = (79.5 + 10) / 100 = 0.895
    // блок: 0.895 > 0.9 — false
    // уклонение: 0.895 > 0.89 — true
    jest.spyOn(Math, 'random').mockReturnValue(0.795);

    const player = new Warrior(0, 'Воин');
    const lifeBefore = player.life;

    player.takeAttack(20);

    expect(player.life).toBe(lifeBefore);
  });

  test('takeAttack: обычный урон уменьшает жизнь', () => {
    jest.restoreAllMocks();
    jest.spyOn(Math, 'random').mockReturnValue(0.1);

    const player = new Warrior(0, 'Воин');
    const lifeBefore = player.life;

    player.takeAttack(20);

    expect(player.life).toBe(lifeBefore - 20);
  });

  test('tryAttack: не достаёт, затем атака и двойной урон вплотную', () => {
    jest.restoreAllMocks();
    jest.spyOn(Math, 'random').mockReturnValue(0.5);

    const warrior = new Warrior(0, 'Алёша Попович');
    const archer = new Archer(2, 'Леголас');

    // Не достаёт: меч range 1, distance 2
    warrior.tryAttack(archer);
    expect(archer.life).toBe(80);

    warrior.moveRight(1); // position 1
    warrior.tryAttack(archer);

    // (10 + 25) * 0.6 / 1 = 21
    expect(archer.life).toBeCloseTo(80 - 21);

    warrior.moveRight(1); // position 2, вплотную
    warrior.tryAttack(archer);

    // Урон 21 * 2 = 42, Леголас отлетает на 1
    expect(archer.life).toBeCloseTo(80 - 21 - 42);
    expect(archer.position).toBe(3);
  });

  test('chooseEnemy выбирает живого врага с минимальной жизнью', () => {
    const player = new Warrior(0, 'Воин');
    const enemy1 = new Archer(1, 'Лучник');
    const enemy2 = new Mage(2, 'Маг');

    enemy1.life = 50;
    enemy2.life = 30;

    const enemy = player.chooseEnemy([player, enemy1, enemy2]);
    expect(enemy).toBe(enemy2);
  });

  test('moveToEnemy двигается в сторону врага', () => {
    const warrior = new Warrior(0, 'Воин');
    const enemy = new Archer(5, 'Лучник');

    warrior.moveToEnemy(enemy);
    expect(warrior.position).toBe(2); // speed = 2
  });

  test('turn выбирает врага, двигается и атакует', () => {
    jest.restoreAllMocks();
    jest.spyOn(Math, 'random').mockReturnValue(0.5);

    const warrior = new Warrior(0, 'Воин');
    const enemy = new Archer(1, 'Лучник');

    warrior.turn([warrior, enemy]);

    expect(warrior.position).toBe(0);
    expect(enemy.life).toBeCloseTo(80 - 21);
  });
});

describe('Классы игроков', () => {
  beforeEach(() => {
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('Warrior', () => {
    const warrior = new Warrior(10, 'Алёша Попович');

    expect(warrior.life).toBe(120);
    expect(warrior.speed).toBe(2);
    expect(warrior.description).toBe('Воин');
    expect(warrior.weapon).toBeInstanceOf(Sword);
  });

  test('Warrior.takeDamage: урон уходит в ману при жизни < 50% и удаче > 0.8', () => {
    jest.restoreAllMocks();
    jest.spyOn(Math, 'random').mockReturnValue(0.9);
    // getLuck = (90 + 10) / 100 = 1.0 > 0.8

    const warrior = new Warrior(0, 'Воин');
    warrior.life = 50; // < 120 / 2
    warrior.magic = 20;

    warrior.takeDamage(5);

    expect(warrior.life).toBe(50);
    expect(warrior.magic).toBe(15);
  });

  test('Archer.getDamage использует свою формулу', () => {
    const archer = new Archer(0, 'Лучник');

    // (5 + 10) * 0.6 * 1 / 3 = 3
    expect(archer.getDamage(1)).toBeCloseTo(3);

    // (5 + 10) * 0.6 * 3 / 3 = 9
    expect(archer.getDamage(3)).toBeCloseTo(9);

    expect(archer.getDamage(4)).toBe(0);
  });

  test('Mage.takeDamage уменьшает урон и ману при мане > 50%', () => {
    const mage = new Mage(0, 'Гендальф');

    mage.takeDamage(50);
    expect(mage.life).toBe(45);
    expect(mage.magic).toBe(88);

    mage.takeDamage(20);
    expect(mage.life).toBe(35);
    expect(mage.magic).toBe(76);
  });

  test('Dwarf: каждый шестой удар слабее в 2 раза', () => {
    const dwarf = new Dwarf(0, 'Гном');

    for (let i = 0; i < 5; i++) {
      dwarf.takeDamage(10);
    }
    expect(dwarf.life).toBe(80);

    // Шестой удар: 10 / 2 = 5
    dwarf.takeDamage(10);
    expect(dwarf.life).toBe(75);
  });

  test('Crossbowman', () => {
    const crossbowman = new Crossbowman(0, 'Арбалетчик');

    expect(crossbowman.life).toBe(85);
    expect(crossbowman.attack).toBe(8);
    expect(crossbowman.agility).toBe(20);
    expect(crossbowman.luck).toBe(15);
    expect(crossbowman.description).toBe('Арбалетчик');
    expect(crossbowman.weapon).toBeInstanceOf(LongBow);
  });

  test('Demiurge.getDamage увеличивает урон в 1.5 раза', () => {
    const demiurge = new Demiurge(0, 'Демиург');

    // getLuck = (50 + 12) / 100 = 0.62 > 0.6
    // (6 + 10) * 0.62 / 1 = 9.92
    // 9.92 * 1.5 = 14.88
    expect(demiurge.getDamage(1)).toBeCloseTo(14.88);
  });
});

describe('play', () => {
  beforeEach(() => {
    jest.spyOn(Math, 'random').mockReturnValue(0.1);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('play возвращает победителя', () => {
    const player1 = new Player(0, 'Игрок 1');
    const player2 = new Player(1, 'Игрок 2');

    player1.life = 1;
    player2.life = 1;
    player1.attack = 100;
    player2.attack = 100;

    const winner = play([player1, player2]);

    expect(winner).toBeTruthy();
    expect(winner.isDead()).toBe(false);
  });
});