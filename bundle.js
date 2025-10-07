(function(){function p(o,i,f){var a="function"==typeof require&&require;function c(n,r){if(!i[n]){if(!o[n]){var e="function"==typeof require&&require;if(!r&&e)return e(n,!0);if(a)return a(n,!0);var r=new Error("Cannot find module '"+n+"'");throw r.code="MODULE_NOT_FOUND",r}var e=i[n]={exports:{}};o[n][0].call(e.exports,function(r){var e;return c(o[n][1][r]||r)},e,e.exports,p,o,i,f)}return i[n].exports}for(var r=0;r<f.length;r++)c(f[r]);return c}return p})()({1:[function(require,module,exports){
class Coin {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = this.height = 10;
    this.collected = false;
  }

  draw(ctx) {
    ctx.fillStyle = this.collected ? '#ccc' : '#ff0';
    ctx.strokeStyle = 'black';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.width, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

module.exports = Coin;
},{}],2:[function(require,module,exports){
class HUD {
  constructor(player) {
    this.player = player;

    this.x = 15;
    this.y = 5;
  }

  draw(ctx) {
    ctx.fillStyle = 'black';
    ctx.font = '25px sans-serif';
    ctx.textBaseline = 'top'
    ctx.fillText('Score: '+this.player.score, this.x, this.y);
  }
}

module.exports = HUD;
},{}],3:[function(require,module,exports){
class Input {
  constructor(docBody) {
    this.UP_ARROW = 38; this.RT_ARROW = 39; this.LT_ARROW = 37; this.DN_ARROW = 40; this.SPACE = 32;
    
    this.keys = [];
  
    docBody.addEventListener('keydown', (e) => {
      this.keys[e.keyCode] = true;
    });
  
    docBody.addEventListener('keyup', (e) => {
      this.keys[e.keyCode] = false;
    });
  }

  check(key) {
    return this.keys[key];
  }

  getHorizontal() {
    let r = this.check(this.RT_ARROW);
    let l = this.check(this.LT_ARROW);
    return r && l ? 0 : r ? 1 : l ?  -1 : 0;
  }

  getVertical() {
    return this.check(this.UP_ARROW) || this.check(this.SPACE);
  }
}

module.exports = Input;
},{}],4:[function(require,module,exports){
const Platform = require('./platform');
const Coin = require('./coin');
const util = require('./util');

class Level {
  constructor(stageProps) {
    this.platforms = [];
    this.coins = [];

    // border left/right
    this.platforms.push(new Platform(0, 0, 10, stageProps.height));
    this.platforms.push(new Platform(stageProps.width - 10, 0, 50, stageProps.height));
    // border top/bottom
    this.platforms.push(new Platform(0, 0, stageProps.width, 2));
    this.platforms.push(new Platform(0, stageProps.height-2, stageProps.width, 50));
    // platforms
    this.platforms.push(new Platform(stageProps.width/2 - 100, stageProps.height - 100, 200, 13));
    this.platforms.push(new Platform(stageProps.width/2 - 280, stageProps.height - 200, 200, 13));
    this.platforms.push(new Platform(stageProps.width/2 - 460, stageProps.height - 300, 200, 13));
    this.platforms.push(new Platform(stageProps.width/2 - 640, stageProps.height - 400, 200, 13));
    this.platforms.push(new Platform(stageProps.width/2 - 460, stageProps.height - 500, 200, 13));
    this.platforms.push(new Platform(stageProps.width/2 - 280, stageProps.height - 600, 200, 13));
    this.platforms.push(new Platform(stageProps.width/2 - 100, stageProps.height - 700, 200, 13));
    this.platforms.push(new Platform(stageProps.width/2 + 80, stageProps.height - 800, 200, 13));
    this.platforms.push(new Platform(stageProps.width/2 + 260, stageProps.height - 900, 200, 13));

    this.coins.push(new Coin(stageProps.width/2 + 360, stageProps.height - 1000));
  }

  collide(player) {
    player.grounded = false;
    this.platforms.forEach((platform) => {
      var collisionInfo = util.collide(player, platform);
      if (collisionInfo) {
        switch(collisionInfo.direction) {
          case 't': 
            player.y += collisionInfo.overlap.oY; break;
          case 'b':
            player.y -= collisionInfo.overlap.oY; break;
          case 'l':
            player.x += collisionInfo.overlap.oX; break;
          case 'r':
            player.x -= collisionInfo.overlap.oX; break;
        }

        if (collisionInfo.direction == 'l' || collisionInfo.direction == 'r') {
          player.velX = 0; player.jumping = false;
        } else if (collisionInfo.direction == 'b') {
          player.grounded = true; player.jumping = false;
        } else if (collisionInfo.direction == 't') {
          player.velY = 0;
        }
      }
    });

    this.coins.forEach((coin) => {
      if (coin.collected) return;

      var collisionInfo = util.collide(player, coin);
      if (collisionInfo) {
        coin.collected = true;
        player.score++;
        console.log('Congrats, you made it!');
      }
    });
  }

  draw(ctx) {
    this.platforms.forEach((p) => {
      p.draw(ctx);
    });

    this.coins.forEach((coin) => {
      coin.draw(ctx);
    });
  }
}

module.exports = Level;

},{"./coin":1,"./platform":5,"./util":7}],5:[function(require,module,exports){
class Platform {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }

    draw(ctx) {
      ctx.fillStyle = "black";
      ctx.beginPath();
      ctx.rect(this.x, this.y, this.width, this.height);
      ctx.fill();
      ctx.closePath();
    } 
}

module.exports = Platform;
},{}],6:[function(require,module,exports){
const util = require('./util');

class Player {
  constructor(stageProps) {
    console.log('Hello, Player');
    
    this.width = this.height = 20;
    this.x = stageProps.width/2;
    this.y = stageProps.height/2 - this.height;
    this.speed = 6;
    this.velX = 0;
    this.velY = 0;
    this.jumping = false;
    this.grounded = false;
    this.stageProps = stageProps;
    this.score = 0;
    this.hasMoved = false;
  }

  move(horizontal, vertical) {
    horizontal = util.normalize(horizontal);
    this.velX += horizontal;
    this.velX = util.clamp(this.velX, this.speed);
    this.velX *= this.stageProps.friction;

    if (vertical) {
      if (!this.jumping && this.grounded) {
        this.jumping = true;
        this.grounded = false;
        this.velY = -this.speed*2
        this.hasMoved = true;
      }
    }

    this.velY += this.stageProps.gravity;

    if (this.grounded) this.velY = 0;

    this.x += this.velX;
    this.y += this.velY;

    if (this.hasMoved) {
      let heights = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];
      for (let n=1; n<heights.length; n++) {
        // detection is a bit buggy, jumping on a platform is required to populate
        if (this.y <= this.stageProps.height - heights[n]) {
          this.score = Math.max(this.score, parseInt(heights[n] / 100 - 1));
        }
      };
    }

    //keep the player on screen
    //no longer needed if the Level has wall objects
    //this.x = util.clamp(this.x, this.stageProps.width - this.width, 0);
    //this.y = util.clamp(this.y, this.stageProps.height - this.height, 0);

    //if (this.y >= this.stageProps.height - this.height) { this.jumping = false; this.grounded = true; }
  }

  draw(ctx) {
    ctx.fillStyle = "red";
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }
}

module.exports = Player;

},{"./util":7}],7:[function(require,module,exports){
class Util {
  constructor() {}

  normalize(i) {
    return i < 0 ? -1 : i > 0 ? 1 : 0;
  }

  clamp(i, v1, v2) {
    if (this.not(v2)) v2 = -v1;
    let minValue = Math.min(v1, v2);
    let maxValue = Math.max(v1, v2);
    if (i < minValue) return minValue;
    if (i > maxValue) return maxValue;
    return i;
  }

  not(o){
    return o === undefined || o === null;
  }

  collide(a, b) {
    if (!this.objectsHaveAllProps([a,b], ['x', 'y', 'width', 'height'])) {
      throw new Error('Cannot check collisions on provided objects');
    }

    let vX = (a.x + (a.width/2)) - (b.x + (b.width/2));
    let vY = (a.y + (a.height/2)) - (b.y + (b.height/2));
    let halfW = (a.width/2) + (b.width/2);
    let halfH = (a.height/2) + (b.height/2);
    let collInfo = null;

    if (Math.abs(vX) < halfW && Math.abs(vY) < halfH) {
      let oX = halfW - Math.abs(vX);
      let oY = halfH - Math.abs(vY);
      collInfo = {};

      if (oX >= oY) {
        collInfo.direction = vY > 0 ? 't' : 'b';
      } else {
        collInfo.direction = vX > 0 ? 'l' : 'r';
      }

      collInfo.overlap = { oX, oY };
    }

    return collInfo;
  }

  objectsHaveAllProps(objs, props) {
    for (let obj of objs) {
      if (!this.objectHasAllProps(obj, props)) return false;
    }

    return true;
  }

  objectHasAllProps(obj, props) {
    for (let prop of props) {
      if (!obj.hasOwnProperty(prop)) return false;
    }

    return true;
  }
}

module.exports = new Util();

},{}],8:[function(require,module,exports){
const Player = require('./classes/player');
const Input = require('./classes/input');
const Level = require('./classes/level');
const HUD = require('./classes/hud');

class CVS {
  constructor() {
    console.log("Hello, CanvasGame");
    
    this.canvas = document.getElementById("canvas");
    this.ctx = canvas.getContext('2d');
    this.stageProps = {
      width:1920,
      height:1080,
      friction:0.8,
      gravity:0.6
    };

    this.canvas.width = this.stageProps.width;
    this.canvas.height = this.stageProps.height;

    this.player = new Player(this.stageProps);
    this.input = new Input(document.body);
    this.level = new Level(this.stageProps);
    this.hud = new HUD(this.player);

    window.addEventListener("load", () => { this.update(); } );
  }

  update() {
    this.ctx.clearRect(0, 0, this.stageProps.width, this.stageProps.height);
    
    //player
    this.player.move(this.input.getHorizontal(), this.input.getVertical());

    //check collisions
    this.level.collide(this.player);

    //draw
    this.player.draw(this.ctx);
    this.level.draw(this.ctx);
    this.hud.draw(this.ctx);


    requestAnimationFrame(() => { this.update(); });
  }
}

(function(){
  let requestAnimationFrame = window.requestAnimationFrame || 
                              window.mozRequestAnimationFrame || 
                              window.webkitRequestAnimationFrame || 
                              window.msRequestAnimationFrame;

  window.requestAnimationFrame = requestAnimationFrame;

  let cvs = new CVS();
})()


},{"./classes/hud":2,"./classes/input":3,"./classes/level":4,"./classes/player":6}]},{},[8])
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi91c3Ivc2hhcmUvbm9kZWpzL2Jyb3dzZXItcGFjay9fcHJlbHVkZS5qcyIsImNsYXNzZXMvY29pbi5qcyIsImNsYXNzZXMvaHVkLmpzIiwiY2xhc3Nlcy9pbnB1dC5qcyIsImNsYXNzZXMvbGV2ZWwuanMiLCJjbGFzc2VzL3BsYXRmb3JtLmpzIiwiY2xhc3Nlcy9wbGF5ZXIuanMiLCJjbGFzc2VzL3V0aWwuanMiLCJtYWluLmpzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBO0FDQUE7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7O0FDbEJBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7O0FDaEJBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBOztBQzlCQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBOztBQy9FQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7O0FDakJBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBOztBQ2xFQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTs7QUNsRUE7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBIiwiZmlsZSI6ImdlbmVyYXRlZC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzQ29udGVudCI6WyIoZnVuY3Rpb24oKXtmdW5jdGlvbiBwKG8saSxmKXt2YXIgYT1cImZ1bmN0aW9uXCI9PXR5cGVvZiByZXF1aXJlJiZyZXF1aXJlO2Z1bmN0aW9uIGMobixyKXtpZighaVtuXSl7aWYoIW9bbl0pe3ZhciBlPVwiZnVuY3Rpb25cIj09dHlwZW9mIHJlcXVpcmUmJnJlcXVpcmU7aWYoIXImJmUpcmV0dXJuIGUobiwhMCk7aWYoYSlyZXR1cm4gYShuLCEwKTt2YXIgcj1uZXcgRXJyb3IoXCJDYW5ub3QgZmluZCBtb2R1bGUgJ1wiK24rXCInXCIpO3Rocm93IHIuY29kZT1cIk1PRFVMRV9OT1RfRk9VTkRcIixyfXZhciBlPWlbbl09e2V4cG9ydHM6e319O29bbl1bMF0uY2FsbChlLmV4cG9ydHMsZnVuY3Rpb24ocil7dmFyIGU7cmV0dXJuIGMob1tuXVsxXVtyXXx8cil9LGUsZS5leHBvcnRzLHAsbyxpLGYpfXJldHVybiBpW25dLmV4cG9ydHN9Zm9yKHZhciByPTA7cjxmLmxlbmd0aDtyKyspYyhmW3JdKTtyZXR1cm4gY31yZXR1cm4gcH0pKCkiLCJjbGFzcyBDb2luIHtcbiAgY29uc3RydWN0b3IoeCwgeSkge1xuICAgIHRoaXMueCA9IHg7XG4gICAgdGhpcy55ID0geTtcbiAgICB0aGlzLndpZHRoID0gdGhpcy5oZWlnaHQgPSAxMDtcbiAgICB0aGlzLmNvbGxlY3RlZCA9IGZhbHNlO1xuICB9XG5cbiAgZHJhdyhjdHgpIHtcbiAgICBjdHguZmlsbFN0eWxlID0gdGhpcy5jb2xsZWN0ZWQgPyAnI2NjYycgOiAnI2ZmMCc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ2JsYWNrJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyh0aGlzLngsIHRoaXMueSwgdGhpcy53aWR0aCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG59XG5cbm1vZHVsZS5leHBvcnRzID0gQ29pbjsiLCJjbGFzcyBIVUQge1xuICBjb25zdHJ1Y3RvcihwbGF5ZXIpIHtcbiAgICB0aGlzLnBsYXllciA9IHBsYXllcjtcblxuICAgIHRoaXMueCA9IDE1O1xuICAgIHRoaXMueSA9IDU7XG4gIH1cblxuICBkcmF3KGN0eCkge1xuICAgIGN0eC5maWxsU3R5bGUgPSAnYmxhY2snO1xuICAgIGN0eC5mb250ID0gJzI1cHggc2Fucy1zZXJpZic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnXG4gICAgY3R4LmZpbGxUZXh0KCdTY29yZTogJyt0aGlzLnBsYXllci5zY29yZSwgdGhpcy54LCB0aGlzLnkpO1xuICB9XG59XG5cbm1vZHVsZS5leHBvcnRzID0gSFVEOyIsImNsYXNzIElucHV0IHtcbiAgY29uc3RydWN0b3IoZG9jQm9keSkge1xuICAgIHRoaXMuVVBfQVJST1cgPSAzODsgdGhpcy5SVF9BUlJPVyA9IDM5OyB0aGlzLkxUX0FSUk9XID0gMzc7IHRoaXMuRE5fQVJST1cgPSA0MDsgdGhpcy5TUEFDRSA9IDMyO1xuICAgIFxuICAgIHRoaXMua2V5cyA9IFtdO1xuICBcbiAgICBkb2NCb2R5LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5rZXlzW2Uua2V5Q29kZV0gPSB0cnVlO1xuICAgIH0pO1xuICBcbiAgICBkb2NCb2R5LmFkZEV2ZW50TGlzdGVuZXIoJ2tleXVwJywgKGUpID0+IHtcbiAgICAgIHRoaXMua2V5c1tlLmtleUNvZGVdID0gZmFsc2U7XG4gICAgfSk7XG4gIH1cblxuICBjaGVjayhrZXkpIHtcbiAgICByZXR1cm4gdGhpcy5rZXlzW2tleV07XG4gIH1cblxuICBnZXRIb3Jpem9udGFsKCkge1xuICAgIGxldCByID0gdGhpcy5jaGVjayh0aGlzLlJUX0FSUk9XKTtcbiAgICBsZXQgbCA9IHRoaXMuY2hlY2sodGhpcy5MVF9BUlJPVyk7XG4gICAgcmV0dXJuIHIgJiYgbCA/IDAgOiByID8gMSA6IGwgPyAgLTEgOiAwO1xuICB9XG5cbiAgZ2V0VmVydGljYWwoKSB7XG4gICAgcmV0dXJuIHRoaXMuY2hlY2sodGhpcy5VUF9BUlJPVykgfHwgdGhpcy5jaGVjayh0aGlzLlNQQUNFKTtcbiAgfVxufVxuXG5tb2R1bGUuZXhwb3J0cyA9IElucHV0OyIsImNvbnN0IFBsYXRmb3JtID0gcmVxdWlyZSgnLi9wbGF0Zm9ybScpO1xuY29uc3QgQ29pbiA9IHJlcXVpcmUoJy4vY29pbicpO1xuY29uc3QgdXRpbCA9IHJlcXVpcmUoJy4vdXRpbCcpO1xuXG5jbGFzcyBMZXZlbCB7XG4gIGNvbnN0cnVjdG9yKHN0YWdlUHJvcHMpIHtcbiAgICB0aGlzLnBsYXRmb3JtcyA9IFtdO1xuICAgIHRoaXMuY29pbnMgPSBbXTtcblxuICAgIC8vIGJvcmRlciBsZWZ0L3JpZ2h0XG4gICAgdGhpcy5wbGF0Zm9ybXMucHVzaChuZXcgUGxhdGZvcm0oMCwgMCwgMTAsIHN0YWdlUHJvcHMuaGVpZ2h0KSk7XG4gICAgdGhpcy5wbGF0Zm9ybXMucHVzaChuZXcgUGxhdGZvcm0oc3RhZ2VQcm9wcy53aWR0aCAtIDEwLCAwLCA1MCwgc3RhZ2VQcm9wcy5oZWlnaHQpKTtcbiAgICAvLyBib3JkZXIgdG9wL2JvdHRvbVxuICAgIHRoaXMucGxhdGZvcm1zLnB1c2gobmV3IFBsYXRmb3JtKDAsIDAsIHN0YWdlUHJvcHMud2lkdGgsIDIpKTtcbiAgICB0aGlzLnBsYXRmb3Jtcy5wdXNoKG5ldyBQbGF0Zm9ybSgwLCBzdGFnZVByb3BzLmhlaWdodC0yLCBzdGFnZVByb3BzLndpZHRoLCA1MCkpO1xuICAgIC8vIHBsYXRmb3Jtc1xuICAgIHRoaXMucGxhdGZvcm1zLnB1c2gobmV3IFBsYXRmb3JtKHN0YWdlUHJvcHMud2lkdGgvMiAtIDEwMCwgc3RhZ2VQcm9wcy5oZWlnaHQgLSAxMDAsIDIwMCwgMTMpKTtcbiAgICB0aGlzLnBsYXRmb3Jtcy5wdXNoKG5ldyBQbGF0Zm9ybShzdGFnZVByb3BzLndpZHRoLzIgLSAyODAsIHN0YWdlUHJvcHMuaGVpZ2h0IC0gMjAwLCAyMDAsIDEzKSk7XG4gICAgdGhpcy5wbGF0Zm9ybXMucHVzaChuZXcgUGxhdGZvcm0oc3RhZ2VQcm9wcy53aWR0aC8yIC0gNDYwLCBzdGFnZVByb3BzLmhlaWdodCAtIDMwMCwgMjAwLCAxMykpO1xuICAgIHRoaXMucGxhdGZvcm1zLnB1c2gobmV3IFBsYXRmb3JtKHN0YWdlUHJvcHMud2lkdGgvMiAtIDY0MCwgc3RhZ2VQcm9wcy5oZWlnaHQgLSA0MDAsIDIwMCwgMTMpKTtcbiAgICB0aGlzLnBsYXRmb3Jtcy5wdXNoKG5ldyBQbGF0Zm9ybShzdGFnZVByb3BzLndpZHRoLzIgLSA0NjAsIHN0YWdlUHJvcHMuaGVpZ2h0IC0gNTAwLCAyMDAsIDEzKSk7XG4gICAgdGhpcy5wbGF0Zm9ybXMucHVzaChuZXcgUGxhdGZvcm0oc3RhZ2VQcm9wcy53aWR0aC8yIC0gMjgwLCBzdGFnZVByb3BzLmhlaWdodCAtIDYwMCwgMjAwLCAxMykpO1xuICAgIHRoaXMucGxhdGZvcm1zLnB1c2gobmV3IFBsYXRmb3JtKHN0YWdlUHJvcHMud2lkdGgvMiAtIDEwMCwgc3RhZ2VQcm9wcy5oZWlnaHQgLSA3MDAsIDIwMCwgMTMpKTtcbiAgICB0aGlzLnBsYXRmb3Jtcy5wdXNoKG5ldyBQbGF0Zm9ybShzdGFnZVByb3BzLndpZHRoLzIgKyA4MCwgc3RhZ2VQcm9wcy5oZWlnaHQgLSA4MDAsIDIwMCwgMTMpKTtcbiAgICB0aGlzLnBsYXRmb3Jtcy5wdXNoKG5ldyBQbGF0Zm9ybShzdGFnZVByb3BzLndpZHRoLzIgKyAyNjAsIHN0YWdlUHJvcHMuaGVpZ2h0IC0gOTAwLCAyMDAsIDEzKSk7XG5cbiAgICB0aGlzLmNvaW5zLnB1c2gobmV3IENvaW4oc3RhZ2VQcm9wcy53aWR0aC8yICsgMzYwLCBzdGFnZVByb3BzLmhlaWdodCAtIDEwMDApKTtcbiAgfVxuXG4gIGNvbGxpZGUocGxheWVyKSB7XG4gICAgcGxheWVyLmdyb3VuZGVkID0gZmFsc2U7XG4gICAgdGhpcy5wbGF0Zm9ybXMuZm9yRWFjaCgocGxhdGZvcm0pID0+IHtcbiAgICAgIHZhciBjb2xsaXNpb25JbmZvID0gdXRpbC5jb2xsaWRlKHBsYXllciwgcGxhdGZvcm0pO1xuICAgICAgaWYgKGNvbGxpc2lvbkluZm8pIHtcbiAgICAgICAgc3dpdGNoKGNvbGxpc2lvbkluZm8uZGlyZWN0aW9uKSB7XG4gICAgICAgICAgY2FzZSAndCc6IFxuICAgICAgICAgICAgcGxheWVyLnkgKz0gY29sbGlzaW9uSW5mby5vdmVybGFwLm9ZOyBicmVhaztcbiAgICAgICAgICBjYXNlICdiJzpcbiAgICAgICAgICAgIHBsYXllci55IC09IGNvbGxpc2lvbkluZm8ub3ZlcmxhcC5vWTsgYnJlYWs7XG4gICAgICAgICAgY2FzZSAnbCc6XG4gICAgICAgICAgICBwbGF5ZXIueCArPSBjb2xsaXNpb25JbmZvLm92ZXJsYXAub1g7IGJyZWFrO1xuICAgICAgICAgIGNhc2UgJ3InOlxuICAgICAgICAgICAgcGxheWVyLnggLT0gY29sbGlzaW9uSW5mby5vdmVybGFwLm9YOyBicmVhaztcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChjb2xsaXNpb25JbmZvLmRpcmVjdGlvbiA9PSAnbCcgfHwgY29sbGlzaW9uSW5mby5kaXJlY3Rpb24gPT0gJ3InKSB7XG4gICAgICAgICAgcGxheWVyLnZlbFggPSAwOyBwbGF5ZXIuanVtcGluZyA9IGZhbHNlO1xuICAgICAgICB9IGVsc2UgaWYgKGNvbGxpc2lvbkluZm8uZGlyZWN0aW9uID09ICdiJykge1xuICAgICAgICAgIHBsYXllci5ncm91bmRlZCA9IHRydWU7IHBsYXllci5qdW1waW5nID0gZmFsc2U7XG4gICAgICAgIH0gZWxzZSBpZiAoY29sbGlzaW9uSW5mby5kaXJlY3Rpb24gPT0gJ3QnKSB7XG4gICAgICAgICAgcGxheWVyLnZlbFkgPSAwO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvaW5zLmZvckVhY2goKGNvaW4pID0+IHtcbiAgICAgIGlmIChjb2luLmNvbGxlY3RlZCkgcmV0dXJuO1xuXG4gICAgICB2YXIgY29sbGlzaW9uSW5mbyA9IHV0aWwuY29sbGlkZShwbGF5ZXIsIGNvaW4pO1xuICAgICAgaWYgKGNvbGxpc2lvbkluZm8pIHtcbiAgICAgICAgY29pbi5jb2xsZWN0ZWQgPSB0cnVlO1xuICAgICAgICBwbGF5ZXIuc2NvcmUrKztcbiAgICAgICAgY29uc29sZS5sb2coJ0NvbmdyYXRzLCB5b3UgbWFkZSBpdCEnKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGRyYXcoY3R4KSB7XG4gICAgdGhpcy5wbGF0Zm9ybXMuZm9yRWFjaCgocCkgPT4ge1xuICAgICAgcC5kcmF3KGN0eCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvaW5zLmZvckVhY2goKGNvaW4pID0+IHtcbiAgICAgIGNvaW4uZHJhdyhjdHgpO1xuICAgIH0pO1xuICB9XG59XG5cbm1vZHVsZS5leHBvcnRzID0gTGV2ZWw7XG4iLCJjbGFzcyBQbGF0Zm9ybSB7XG4gICAgY29uc3RydWN0b3IoeCwgeSwgd2lkdGgsIGhlaWdodCkge1xuICAgICAgICB0aGlzLnggPSB4O1xuICAgICAgICB0aGlzLnkgPSB5O1xuICAgICAgICB0aGlzLndpZHRoID0gd2lkdGg7XG4gICAgICAgIHRoaXMuaGVpZ2h0ID0gaGVpZ2h0O1xuICAgIH1cblxuICAgIGRyYXcoY3R4KSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gXCJibGFja1wiO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LnJlY3QodGhpcy54LCB0aGlzLnksIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgfSBcbn1cblxubW9kdWxlLmV4cG9ydHMgPSBQbGF0Zm9ybTsiLCJjb25zdCB1dGlsID0gcmVxdWlyZSgnLi91dGlsJyk7XG5cbmNsYXNzIFBsYXllciB7XG4gIGNvbnN0cnVjdG9yKHN0YWdlUHJvcHMpIHtcbiAgICBjb25zb2xlLmxvZygnSGVsbG8sIFBsYXllcicpO1xuICAgIFxuICAgIHRoaXMud2lkdGggPSB0aGlzLmhlaWdodCA9IDIwO1xuICAgIHRoaXMueCA9IHN0YWdlUHJvcHMud2lkdGgvMjtcbiAgICB0aGlzLnkgPSBzdGFnZVByb3BzLmhlaWdodC8yIC0gdGhpcy5oZWlnaHQ7XG4gICAgdGhpcy5zcGVlZCA9IDY7XG4gICAgdGhpcy52ZWxYID0gMDtcbiAgICB0aGlzLnZlbFkgPSAwO1xuICAgIHRoaXMuanVtcGluZyA9IGZhbHNlO1xuICAgIHRoaXMuZ3JvdW5kZWQgPSBmYWxzZTtcbiAgICB0aGlzLnN0YWdlUHJvcHMgPSBzdGFnZVByb3BzO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuaGFzTW92ZWQgPSBmYWxzZTtcbiAgfVxuXG4gIG1vdmUoaG9yaXpvbnRhbCwgdmVydGljYWwpIHtcbiAgICBob3Jpem9udGFsID0gdXRpbC5ub3JtYWxpemUoaG9yaXpvbnRhbCk7XG4gICAgdGhpcy52ZWxYICs9IGhvcml6b250YWw7XG4gICAgdGhpcy52ZWxYID0gdXRpbC5jbGFtcCh0aGlzLnZlbFgsIHRoaXMuc3BlZWQpO1xuICAgIHRoaXMudmVsWCAqPSB0aGlzLnN0YWdlUHJvcHMuZnJpY3Rpb247XG5cbiAgICBpZiAodmVydGljYWwpIHtcbiAgICAgIGlmICghdGhpcy5qdW1waW5nICYmIHRoaXMuZ3JvdW5kZWQpIHtcbiAgICAgICAgdGhpcy5qdW1waW5nID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5ncm91bmRlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnZlbFkgPSAtdGhpcy5zcGVlZCoyXG4gICAgICAgIHRoaXMuaGFzTW92ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMudmVsWSArPSB0aGlzLnN0YWdlUHJvcHMuZ3Jhdml0eTtcblxuICAgIGlmICh0aGlzLmdyb3VuZGVkKSB0aGlzLnZlbFkgPSAwO1xuXG4gICAgdGhpcy54ICs9IHRoaXMudmVsWDtcbiAgICB0aGlzLnkgKz0gdGhpcy52ZWxZO1xuXG4gICAgaWYgKHRoaXMuaGFzTW92ZWQpIHtcbiAgICAgIGxldCBoZWlnaHRzID0gWzEwMCwgMjAwLCAzMDAsIDQwMCwgNTAwLCA2MDAsIDcwMCwgODAwLCA5MDAsIDEwMDBdO1xuICAgICAgZm9yIChsZXQgbj0xOyBuPGhlaWdodHMubGVuZ3RoOyBuKyspIHtcbiAgICAgICAgLy8gZGV0ZWN0aW9uIGlzIGEgYml0IGJ1Z2d5LCBqdW1waW5nIG9uIGEgcGxhdGZvcm0gaXMgcmVxdWlyZWQgdG8gcG9wdWxhdGVcbiAgICAgICAgaWYgKHRoaXMueSA8PSB0aGlzLnN0YWdlUHJvcHMuaGVpZ2h0IC0gaGVpZ2h0c1tuXSkge1xuICAgICAgICAgIHRoaXMuc2NvcmUgPSBNYXRoLm1heCh0aGlzLnNjb3JlLCBwYXJzZUludChoZWlnaHRzW25dIC8gMTAwIC0gMSkpO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgIH1cblxuICAgIC8va2VlcCB0aGUgcGxheWVyIG9uIHNjcmVlblxuICAgIC8vbm8gbG9uZ2VyIG5lZWRlZCBpZiB0aGUgTGV2ZWwgaGFzIHdhbGwgb2JqZWN0c1xuICAgIC8vdGhpcy54ID0gdXRpbC5jbGFtcCh0aGlzLngsIHRoaXMuc3RhZ2VQcm9wcy53aWR0aCAtIHRoaXMud2lkdGgsIDApO1xuICAgIC8vdGhpcy55ID0gdXRpbC5jbGFtcCh0aGlzLnksIHRoaXMuc3RhZ2VQcm9wcy5oZWlnaHQgLSB0aGlzLmhlaWdodCwgMCk7XG5cbiAgICAvL2lmICh0aGlzLnkgPj0gdGhpcy5zdGFnZVByb3BzLmhlaWdodCAtIHRoaXMuaGVpZ2h0KSB7IHRoaXMuanVtcGluZyA9IGZhbHNlOyB0aGlzLmdyb3VuZGVkID0gdHJ1ZTsgfVxuICB9XG5cbiAgZHJhdyhjdHgpIHtcbiAgICBjdHguZmlsbFN0eWxlID0gXCJyZWRcIjtcbiAgICBjdHguZmlsbFJlY3QodGhpcy54LCB0aGlzLnksIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgfVxufVxuXG5tb2R1bGUuZXhwb3J0cyA9IFBsYXllcjtcbiIsImNsYXNzIFV0aWwge1xuICBjb25zdHJ1Y3RvcigpIHt9XG5cbiAgbm9ybWFsaXplKGkpIHtcbiAgICByZXR1cm4gaSA8IDAgPyAtMSA6IGkgPiAwID8gMSA6IDA7XG4gIH1cblxuICBjbGFtcChpLCB2MSwgdjIpIHtcbiAgICBpZiAodGhpcy5ub3QodjIpKSB2MiA9IC12MTtcbiAgICBsZXQgbWluVmFsdWUgPSBNYXRoLm1pbih2MSwgdjIpO1xuICAgIGxldCBtYXhWYWx1ZSA9IE1hdGgubWF4KHYxLCB2Mik7XG4gICAgaWYgKGkgPCBtaW5WYWx1ZSkgcmV0dXJuIG1pblZhbHVlO1xuICAgIGlmIChpID4gbWF4VmFsdWUpIHJldHVybiBtYXhWYWx1ZTtcbiAgICByZXR1cm4gaTtcbiAgfVxuXG4gIG5vdChvKXtcbiAgICByZXR1cm4gbyA9PT0gdW5kZWZpbmVkIHx8IG8gPT09IG51bGw7XG4gIH1cblxuICBjb2xsaWRlKGEsIGIpIHtcbiAgICBpZiAoIXRoaXMub2JqZWN0c0hhdmVBbGxQcm9wcyhbYSxiXSwgWyd4JywgJ3knLCAnd2lkdGgnLCAnaGVpZ2h0J10pKSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0Nhbm5vdCBjaGVjayBjb2xsaXNpb25zIG9uIHByb3ZpZGVkIG9iamVjdHMnKTtcbiAgICB9XG5cbiAgICBsZXQgdlggPSAoYS54ICsgKGEud2lkdGgvMikpIC0gKGIueCArIChiLndpZHRoLzIpKTtcbiAgICBsZXQgdlkgPSAoYS55ICsgKGEuaGVpZ2h0LzIpKSAtIChiLnkgKyAoYi5oZWlnaHQvMikpO1xuICAgIGxldCBoYWxmVyA9IChhLndpZHRoLzIpICsgKGIud2lkdGgvMik7XG4gICAgbGV0IGhhbGZIID0gKGEuaGVpZ2h0LzIpICsgKGIuaGVpZ2h0LzIpO1xuICAgIGxldCBjb2xsSW5mbyA9IG51bGw7XG5cbiAgICBpZiAoTWF0aC5hYnModlgpIDwgaGFsZlcgJiYgTWF0aC5hYnModlkpIDwgaGFsZkgpIHtcbiAgICAgIGxldCBvWCA9IGhhbGZXIC0gTWF0aC5hYnModlgpO1xuICAgICAgbGV0IG9ZID0gaGFsZkggLSBNYXRoLmFicyh2WSk7XG4gICAgICBjb2xsSW5mbyA9IHt9O1xuXG4gICAgICBpZiAob1ggPj0gb1kpIHtcbiAgICAgICAgY29sbEluZm8uZGlyZWN0aW9uID0gdlkgPiAwID8gJ3QnIDogJ2InO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29sbEluZm8uZGlyZWN0aW9uID0gdlggPiAwID8gJ2wnIDogJ3InO1xuICAgICAgfVxuXG4gICAgICBjb2xsSW5mby5vdmVybGFwID0geyBvWCwgb1kgfTtcbiAgICB9XG5cbiAgICByZXR1cm4gY29sbEluZm87XG4gIH1cblxuICBvYmplY3RzSGF2ZUFsbFByb3BzKG9ianMsIHByb3BzKSB7XG4gICAgZm9yIChsZXQgb2JqIG9mIG9ianMpIHtcbiAgICAgIGlmICghdGhpcy5vYmplY3RIYXNBbGxQcm9wcyhvYmosIHByb3BzKSkgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgb2JqZWN0SGFzQWxsUHJvcHMob2JqLCBwcm9wcykge1xuICAgIGZvciAobGV0IHByb3Agb2YgcHJvcHMpIHtcbiAgICAgIGlmICghb2JqLmhhc093blByb3BlcnR5KHByb3ApKSByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgcmV0dXJuIHRydWU7XG4gIH1cbn1cblxubW9kdWxlLmV4cG9ydHMgPSBuZXcgVXRpbCgpO1xuIiwiY29uc3QgUGxheWVyID0gcmVxdWlyZSgnLi9jbGFzc2VzL3BsYXllcicpO1xuY29uc3QgSW5wdXQgPSByZXF1aXJlKCcuL2NsYXNzZXMvaW5wdXQnKTtcbmNvbnN0IExldmVsID0gcmVxdWlyZSgnLi9jbGFzc2VzL2xldmVsJyk7XG5jb25zdCBIVUQgPSByZXF1aXJlKCcuL2NsYXNzZXMvaHVkJyk7XG5cbmNsYXNzIENWUyB7XG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnNvbGUubG9nKFwiSGVsbG8sIENhbnZhc0dhbWVcIik7XG4gICAgXG4gICAgdGhpcy5jYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChcImNhbnZhc1wiKTtcbiAgICB0aGlzLmN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIHRoaXMuc3RhZ2VQcm9wcyA9IHtcbiAgICAgIHdpZHRoOjE5MjAsXG4gICAgICBoZWlnaHQ6MTA4MCxcbiAgICAgIGZyaWN0aW9uOjAuOCxcbiAgICAgIGdyYXZpdHk6MC42XG4gICAgfTtcblxuICAgIHRoaXMuY2FudmFzLndpZHRoID0gdGhpcy5zdGFnZVByb3BzLndpZHRoO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IHRoaXMuc3RhZ2VQcm9wcy5oZWlnaHQ7XG5cbiAgICB0aGlzLnBsYXllciA9IG5ldyBQbGF5ZXIodGhpcy5zdGFnZVByb3BzKTtcbiAgICB0aGlzLmlucHV0ID0gbmV3IElucHV0KGRvY3VtZW50LmJvZHkpO1xuICAgIHRoaXMubGV2ZWwgPSBuZXcgTGV2ZWwodGhpcy5zdGFnZVByb3BzKTtcbiAgICB0aGlzLmh1ZCA9IG5ldyBIVUQodGhpcy5wbGF5ZXIpO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoXCJsb2FkXCIsICgpID0+IHsgdGhpcy51cGRhdGUoKTsgfSApO1xuICB9XG5cbiAgdXBkYXRlKCkge1xuICAgIHRoaXMuY3R4LmNsZWFyUmVjdCgwLCAwLCB0aGlzLnN0YWdlUHJvcHMud2lkdGgsIHRoaXMuc3RhZ2VQcm9wcy5oZWlnaHQpO1xuICAgIFxuICAgIC8vcGxheWVyXG4gICAgdGhpcy5wbGF5ZXIubW92ZSh0aGlzLmlucHV0LmdldEhvcml6b250YWwoKSwgdGhpcy5pbnB1dC5nZXRWZXJ0aWNhbCgpKTtcblxuICAgIC8vY2hlY2sgY29sbGlzaW9uc1xuICAgIHRoaXMubGV2ZWwuY29sbGlkZSh0aGlzLnBsYXllcik7XG5cbiAgICAvL2RyYXdcbiAgICB0aGlzLnBsYXllci5kcmF3KHRoaXMuY3R4KTtcbiAgICB0aGlzLmxldmVsLmRyYXcodGhpcy5jdHgpO1xuICAgIHRoaXMuaHVkLmRyYXcodGhpcy5jdHgpO1xuXG5cbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4geyB0aGlzLnVwZGF0ZSgpOyB9KTtcbiAgfVxufVxuXG4oZnVuY3Rpb24oKXtcbiAgbGV0IHJlcXVlc3RBbmltYXRpb25GcmFtZSA9IHdpbmRvdy5yZXF1ZXN0QW5pbWF0aW9uRnJhbWUgfHwgXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICB3aW5kb3cubW96UmVxdWVzdEFuaW1hdGlvbkZyYW1lIHx8IFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgd2luZG93LndlYmtpdFJlcXVlc3RBbmltYXRpb25GcmFtZSB8fCBcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHdpbmRvdy5tc1JlcXVlc3RBbmltYXRpb25GcmFtZTtcblxuICB3aW5kb3cucmVxdWVzdEFuaW1hdGlvbkZyYW1lID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lO1xuXG4gIGxldCBjdnMgPSBuZXcgQ1ZTKCk7XG59KSgpXG5cbiJdfQ==
