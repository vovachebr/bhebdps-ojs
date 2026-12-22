// ЗАДАЧА 1. RPG-ПЕРСОНАЖИ

// Базовый класс оружия 
class Weapon {
  constructor(name, attack, durability, range) {
    this.name = name;
    this.attack = attack;
    this.durability = durability;
    this.initDurability = durability;
    this.range = range;
  }

  takeDamage(damage) {
    if (this.durability === Infinity) {
      return;
    }
    this.durability = Math.max(0, this.durability - damage);
  }

  getDamage() {
    if (this.durability <= 0) {
      return 0;
    }
    if (this.durability >= this.initDurability * 0.3) {
      return this.attack;
    }
    return this.attack / 2;
  }

  isBroken() {
    return this.durability <= 0;
  }
}

//Обычное оружие
class Arm extends Weapon {
  constructor() {
    super('Рука', 1, Infinity, 1);
  }
}

class Bow extends Weapon {
  constructor(name = 'Лук', attack = 10, durability = 200, range = 3) {
    super(name, attack, durability, range);
  }
}

class Sword extends Weapon {
  constructor(name = 'Меч', attack = 25, durability = 500, range = 1) {
    super(name, attack, durability, range);
  }
}

class Knife extends Weapon {
  constructor() {
    super('Нож', 5, 300, 1);
  }
}

class Staff extends Weapon {
  constructor(name = 'Посох', attack = 8, durability = 300, range = 2) {
    super(name, attack, durability, range);
  }
}

//Улучшенное оружие
class LongBow extends Bow {
  constructor() {
    super('Длинный лук', 15, 200, 4);
  }
}

class Axe extends Sword {
  constructor() {
    super('Секира', 27, 800, 1);
  }
}

class StormStaff extends Staff {
  constructor() {
    super('Посох Бури', 10, 300, 3);
  }
}

//Базовый класс игрока
class Player {
  constructor(position, name) {
    this.life = 100;
    this.magic = 20;
    this.speed = 1;
    this.attack = 10;
    this.agility = 5;
    this.luck = 10;
    this.description = 'Игрок';
    this.weapon = new Arm();
    this.position = position;
    this.name = name;

    this.maxLife = this.life;
    this.maxMagic = this.magic;
    this.weaponChain = [Arm];
    this.hitsTaken = 0;
  }

  getLuck() {
    return (Math.random() * 100 + this.luck) / 100;
  }

  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }
    const weaponDamage = this.weapon.getDamage();
    return (this.attack + weaponDamage) * this.getLuck() / distance;
  }

  takeDamage(damage) {
    this.life = Math.max(0, this.life - damage);
  }

  isDead() {
    return this.life <= 0;
  }

  //ЗАДАЧА 2. RPG-ПОЕДИНКИ

  moveLeft(distance) {
    const step = Math.min(Math.abs(distance), this.speed);
    this.position -= step;
  }

  moveRight(distance) {
    const step = Math.min(Math.abs(distance), this.speed);
    this.position += step;
  }

  move(distance) {
    if (distance < 0) {
      this.moveLeft(distance);
    } else {
      this.moveRight(distance);
    }
  }

  isAttackBlocked() {
    return this.getLuck() > (100 - this.luck) / 100;
  }

  dodged() {
    return this.getLuck() > (100 - this.agility - this.speed * 3) / 100;
  }

  takeAttack(damage) {
    if (this.isAttackBlocked()) {
      this.weapon.takeDamage(damage);
      this.checkWeapon();
    } else if (this.dodged()) {
      return;
    } else {
      this.takeDamage(damage);
    }
  }

  checkWeapon() {
    if (!this.weapon.isBroken()) {
      return;
    }

    const index = this.weaponChain.findIndex(
      WeaponClass => this.weapon instanceof WeaponClass
    );

    if (index !== -1 && index < this.weaponChain.length - 1) {
      const NextWeapon = this.weaponChain[index + 1];
      this.weapon = new NextWeapon();
    }
  }

  tryAttack(enemy) {
    if (!enemy || enemy.isDead()) {
      return;
    }

    const samePosition = this.position === enemy.position;

    let distance = Math.abs(this.position - enemy.position);
    if (distance === 0) {
      distance = 1;
    }

    if (distance > this.weapon.range) {
      console.log(`${this.name} не достаёт до ${enemy.name}`);
      return;
    }

    this.weapon.takeDamage(10 * this.getLuck());

    let damage = this.getDamage(distance);

    if (samePosition) {
      enemy.moveRight(1);
      damage *= 2;
    }

    enemy.takeAttack(damage);
    this.checkWeapon();

    console.log(
      `${this.name} атакует ${enemy.name} на ${damage.toFixed(2)} урона. ` +
      `Жизнь ${enemy.name}: ${enemy.life.toFixed(2)}`
    );
  }

  chooseEnemy(players) {
    const enemies = players.filter(
      player => player !== this && !player.isDead()
    );

    if (enemies.length === 0) {
      return null;
    }

    return enemies.reduce((minEnemy, player) => {
      return player.life < minEnemy.life ? player : minEnemy;
    });
  }

  moveToEnemy(enemy) {
    if (!enemy) {
      return;
    }

    const diff = enemy.position - this.position;
    if (diff !== 0) {
      this.move(diff);
    }
  }

  turn(players) {
    const enemy = this.chooseEnemy(players);

    if (!enemy) {
      return;
    }

    this.moveToEnemy(enemy);
    this.tryAttack(enemy);
  }
}

//Обычные классы игроков
class Warrior extends Player {
  constructor(position, name) {
    super(position, name);

    this.life = 120;
    this.speed = 2;
    this.description = 'Воин';
    this.weapon = new Sword();

    this.maxLife = this.life;
    this.weaponChain = [Sword, Knife, Arm];
  }

  takeDamage(damage) {

    if (
      this.life < this.maxLife * 0.5 &&
      this.getLuck() > 0.8 &&
      this.magic > 0
    ) {
      const absorbed = Math.min(this.magic, damage);
      this.magic -= absorbed;
      damage -= absorbed;
    }

    if (damage > 0) {
      super.takeDamage(damage);
    }
  }
}

class Archer extends Player {
  constructor(position, name) {
    super(position, name);

    this.life = 80;
    this.magic = 35;
    this.attack = 5;
    this.agility = 10;
    this.description = 'Лучник';
    this.weapon = new Bow();

    this.maxLife = this.life;
    this.maxMagic = this.magic;
    this.weaponChain = [Bow, Knife, Arm];
  }

  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }

    const weaponDamage = this.weapon.getDamage();

    return (
      (this.attack + weaponDamage) *
      this.getLuck() *
      distance /
      this.weapon.range
    );
  }
}

class Mage extends Player {
  constructor(position, name) {
    super(position, name);

    this.life = 70;
    this.magic = 100;
    this.attack = 5;
    this.agility = 8;
    this.description = 'Маг';
    this.weapon = new Staff();

    this.maxLife = this.life;
    this.maxMagic = this.magic;
    this.weaponChain = [Staff, Knife, Arm];
  }

  takeDamage(damage) {
    if (this.magic > this.maxMagic * 0.5) {
      damage /= 2;
      this.magic = Math.max(0, this.magic - 12);
    }

    super.takeDamage(damage);
  }
}

// Улучшенные классы игроков
class Dwarf extends Warrior {
  constructor(position, name) {
    super(position, name);

    this.life = 130;
    this.attack = 15;
    this.luck = 20;
    this.description = 'Гном';
    this.weapon = new Axe();

    this.maxLife = this.life;
    this.maxMagic = this.magic;
    this.weaponChain = [Axe, Knife, Arm];
    this.hitsTaken = 0;
  }

  takeDamage(damage) {
    this.hitsTaken++;


    if (this.hitsTaken % 6 === 0 && this.getLuck() > 0.5) {
      damage /= 2;
    }

    super.takeDamage(damage);
  }
}

class Crossbowman extends Archer {
  constructor(position, name) {
    super(position, name);

    this.life = 85;
    this.attack = 8;
    this.agility = 20;
    this.luck = 15;
    this.description = 'Арбалетчик';
    this.weapon = new LongBow();

    this.maxLife = this.life;
    this.weaponChain = [LongBow, Knife, Arm];
  }
}

class Demiurge extends Mage {
  constructor(position, name) {
    super(position, name);

    this.life = 80;
    this.magic = 120;
    this.attack = 6;
    this.luck = 12;
    this.description = 'Демиург';
    this.weapon = new StormStaff();

    this.maxLife = this.life;
    this.maxMagic = this.magic;
    this.weaponChain = [StormStaff, Knife, Arm];
  }

  getDamage(distance) {
    let damage = super.getDamage(distance);

    if (this.magic > 0 && this.getLuck() > 0.6) {
      damage *= 1.5;
    }

    return damage;
  }
}

//Функция проведения поединка
function play(players) {
  if (!players || players.length === 0) {
    return null;
  }

  let round = 1;

  while (players.filter(player => !player.isDead()).length > 1) {
    console.log(`\n--- Раунд ${round} ---`);

    for (const player of players) {
      if (player.isDead()) {
        continue;
      }

      const alivePlayers = players.filter(p => !p.isDead());

      if (alivePlayers.length <= 1) {
        break;
      }

      player.turn(alivePlayers);
    }

    round++;

    if (round > 1000) {
      break;
    }
  }

  const winner = players.find(player => !player.isDead());

  if (winner) {
    console.log(`\nПобедитель: ${winner.name}`);
  }

  return winner || null;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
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
  };
}