const sides = [
  { path: '/yewtreeweb/', other: '/mathew/' },
  { path: '/mathew/', other: '/yewtreeweb/' },
];

const themeButton = '[data-theme-toggle]';
const motionButton = '[data-motion-toggle]';

function reducedMotion(win: Cypress.AUTWindow) {
  const original = win.matchMedia.bind(win);

  cy.stub(win, 'matchMedia').callsFake((query: string) =>
    query === '(prefers-reduced-motion: reduce)'
      ? { ...original(query), matches: true }
      : original(query),
  );
}

function blockedStorage(win: Cypress.AUTWindow) {
  cy.stub(win.Storage.prototype, 'setItem').throws(
    new win.DOMException('Denied', 'SecurityError'),
  );
}

for (const { path, other } of sides) {
  describe(`Side at ${path}`, () => {
    beforeEach(() => {
      cy.visit(path);
    });

    it('offers a skip link as the first stop for keyboard users', () => {
      cy.press(Cypress.Keyboard.Keys.TAB);
      cy.focused().should('have.attr', 'href', '#main');
    });

    it('marks Home as the current page', () => {
      cy.get(`nav a[href="${path}"]`).should(
        'have.attr',
        'aria-current',
        'page',
      );
    });

    it('switches to the other Side from the header and the footer', () => {
      cy.get(`header a[href="${other}"]`).click();
      cy.location('pathname').should('equal', other);

      cy.visit(path);
      cy.get(`footer a[href="${other}"]`).click();
      cy.location('pathname').should('equal', other);
    });

    it('cycles the theme system, light, dark, system and keeps it after reload', () => {
      ['light', 'dark'].forEach((theme) => {
        cy.get(themeButton).click();
        cy.get('html').should('have.attr', 'data-theme', theme);
        cy.get(themeButton).should('contain', theme);
      });

      cy.reload();
      cy.get('html').should('have.attr', 'data-theme', 'dark');

      cy.get(themeButton).click();
      cy.get(themeButton).should('contain', 'system');
    });

    it('recovers from a tampered stored theme on the next click', () => {
      cy.visit(path, {
        onBeforeLoad: (win) =>
          win.localStorage.setItem('theme', '"><img src=x>'),
      });
      cy.get(themeButton).find('img').should('not.exist');
      cy.get(themeButton).click();
      cy.get('html').should('have.attr', 'data-theme', 'light');
    });

    it('turns animation off and on, reports the state and keeps it after reload', () => {
      cy.get(motionButton).should('have.attr', 'aria-pressed', 'true').click();
      cy.get('html').should('have.attr', 'data-motion', 'off');
      cy.get(motionButton)
        .should('have.attr', 'aria-pressed', 'false')
        .and('contain', 'off');

      cy.reload();
      cy.get('html').should('have.attr', 'data-motion', 'off');

      cy.get(motionButton).click();
      cy.get(motionButton).should('have.attr', 'aria-pressed', 'true');
    });

    it('stops every CSS duration when animation is off', () => {
      cy.get(motionButton).click();
      cy.get('html').then(($html) => {
        expect(
          getComputedStyle($html[0]).getPropertyValue('--motion').trim(),
        ).to.equal('0');
      });
    });

    it('locks animation off when the device asks for reduced motion', () => {
      cy.visit(path, { onBeforeLoad: reducedMotion });
      cy.get(motionButton)
        .should('be.disabled')
        .and('have.attr', 'aria-pressed', 'false');
      cy.get('html').should('have.attr', 'data-motion', 'off');
    });

    it('still switches theme and motion when storage is blocked', () => {
      cy.visit(path, { onBeforeLoad: blockedStorage });
      cy.get(themeButton).click();
      cy.get('html').should('have.attr', 'data-theme', 'light');
      cy.get(motionButton).click();
      cy.get('html').should('have.attr', 'data-motion', 'off');
    });

    it('fits a phone screen without sideways scrolling', () => {
      cy.viewport(320, 640);
      cy.document().then((doc) => {
        expect(doc.documentElement.scrollWidth).to.be.at.most(320);
      });
    });
  });
}
