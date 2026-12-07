const ytw = 'a[href="/yewtreeweb/"]';
const mat = 'a[href="/mathew/"]';

function pointer(type: string, x: number, y: number) {
  cy.get('main').trigger('pointermove', {
    pointerType: type,
    clientX: x,
    clientY: y,
  });
}

describe('Gateway', () => {
  beforeEach(() => {
    cy.viewport(1280, 800);
    cy.visit('/');
  });

  it('cannot be scrolled', () => {
    cy.scrollTo('bottom', { ensureScrollable: false });
    cy.window().its('scrollY').should('equal', 0);
  });

  it('hands the screen to the Side under the mouse and back on leave', () => {
    pointer('mouse', 1200, 400);
    cy.get(mat).should('have.attr', 'data-state', 'active');
    cy.get(ytw).should('have.attr', 'data-state', 'inactive');

    pointer('mouse', 20, 400);
    cy.get(ytw).should('have.attr', 'data-state', 'active');
    cy.get(mat).should('have.attr', 'data-state', 'inactive');

    cy.get('main').trigger('pointerleave');
    cy.get(ytw).should('not.have.attr', 'data-state');
    cy.get(mat).should('not.have.attr', 'data-state');
  });

  it('ignores touch and pen movement so a tap is not hijacked', () => {
    pointer('touch', 1200, 400);
    pointer('pen', 1200, 400);
    cy.get(mat).should('not.have.attr', 'data-state');
  });

  it('splits top and bottom on a portrait screen', () => {
    cy.viewport(390, 844);
    pointer('mouse', 380, 800);
    cy.get(mat).should('have.attr', 'data-state', 'active');

    pointer('mouse', 380, 20);
    cy.get(ytw).should('have.attr', 'data-state', 'active');
  });

  it('follows keyboard focus and releases it on blur', () => {
    cy.get(mat).focus();
    cy.get(mat).should('have.attr', 'data-state', 'active');

    cy.get(mat).blur();
    cy.get(mat).should('not.have.attr', 'data-state');
  });

  [
    [ytw, 'YewTreeWeb'],
    [mat, 'Mathew Teague'],
  ].forEach(([link, name]) => {
    it(`keeps "${name}" readable by screen readers after the letter animation`, () => {
      cy.get(`${link} [data-split-label]`).should(($labels) => {
        const words = [...$labels].map((label) => label.dataset.splitLabel);

        expect(words.join(' ')).to.equal(name);
      });
    });
  });

  (
    [
      [ytw, '/yewtreeweb/', 'left'],
      [mat, '/mathew/', 'right'],
    ] as const
  ).forEach(([link, path, side]) => {
    it(`opens ${path} when the visitor clicks its half`, () => {
      cy.get(link).click(side);
      cy.location('pathname').should('equal', path);
    });
  });

  it('opens a Side from the keyboard', () => {
    cy.get(mat).focus();
    cy.press(Cypress.Keyboard.Keys.ENTER);
    cy.location('pathname').should('equal', '/mathew/');
  });

  it('skips the intro animation when the visitor turned animation off', () => {
    cy.visit('/', {
      onBeforeLoad: (win) => win.localStorage.setItem('motion', 'off'),
    });
    cy.get('main').should('not.have.class', 'gateway--intro');
  });
});
