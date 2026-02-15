import { Component } from '@angular/core';

@Component({
  selector: 'app-pokeball-spinner',
  template: `
    <div class="pokeball">
      <div class="pokeball-top"></div>
      <div class="pokeball-center">
        <div class="pokeball-button"></div>
      </div>
      <div class="pokeball-bottom"></div>
    </div>
  `,
  styles: [`
    :host { display: inline-block; }

    .pokeball {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      position: relative;
      overflow: hidden;
      border: 3px solid #2d2d2d;
      animation: spin 1s linear infinite;
    }

    .pokeball-top {
      height: 50%;
      background: #E3350D;
    }

    .pokeball-bottom {
      height: 50%;
      background: #fff;
    }

    .pokeball-center {
      position: absolute;
      top: 50%;
      left: 0;
      right: 0;
      height: 4px;
      background: #2d2d2d;
      transform: translateY(-50%);
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .pokeball-button {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: #fff;
      border: 3px solid #2d2d2d;
      z-index: 2;
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  `]
})
export class PokeballSpinner {}
