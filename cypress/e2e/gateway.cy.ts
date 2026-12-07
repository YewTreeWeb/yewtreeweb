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

  it('splits top and bottom on a narrow screen', () => {
    cy.viewport(390, 844);
    cy.get(mat).should(($mat) => {
      expect($mat[0].getBoundingClientRect().top).to.be.closeTo(422, 2);
    });

    pointer('mouse', 380, 800);
    cy.get(mat).should('have.attr', 'data-state', 'active');

    pointer('mouse', 380, 20);
    cy.get(ytw).should('have.attr', 'data-state', 'active');
  });

  it('splits left and right on a wide portrait screen such as a tablet', () => {
    cy.viewport(820, 1180);
    pointer('mouse', 800, 100);
    cy.get(mat).should('have.attr', 'data-state', 'active');
  });

  (
    [
      ['wide', 1280, 800, 'width'],
      ['narrow', 390, 844, 'height'],
    ] as const
  ).forEach(([screen, width, height, axis]) => {
    it(`gives most of the ${axis} to the active Side on a ${screen} screen and evens out on leave`, () => {
      const size = (selector: string) =>
        cy
          .get(selector)
          .then(($side) => $side[0].getBoundingClientRect()[axis]);

      const full = axis === 'width' ? width : height;

      cy.viewport(width, height);
      cy.get(mat).focus();
      cy.get(mat).should(($mat) => {
        expect($mat[0].getBoundingClientRect()[axis]).to.be.closeTo(
          full * 0.88,
          2,
        );
      });
      size(ytw).should('be.closeTo', full * 0.12, 2);

      cy.get(mat).blur();
      cy.get(ytw).should(($ytw) => {
        expect($ytw[0].getBoundingClientRect()[axis]).to.be.closeTo(
          full / 2,
          2,
        );
      });
    });
  });

  it('keeps the tagline in place while its Side shrinks', () => {
    cy.get(ytw)
      .find('.tag')
      .then(($tag) => {
        const before = $tag[0].getBoundingClientRect();

        cy.get(mat).focus();
        cy.get(ytw).should(($ytw) => {
          expect($ytw[0].getBoundingClientRect().width).to.be.closeTo(
            1280 * 0.12,
            2,
          );
        });
        cy.get(ytw)
          .find('.tag')
          .should(($after) => {
            const after = $after[0].getBoundingClientRect();

            expect(after.left).to.equal(before.left);
            expect(after.width).to.equal(before.width);
          });
      });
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

  it('keeps the animation toggle readable while YewTreeWeb fills a tablet screen', () => {
    cy.viewport(820, 1180);
    cy.get(ytw).focus();
    cy.get('[data-motion-toggle]')
      .should('have.css', 'background-color')
      .and('not.equal', 'rgba(0, 0, 0, 0)');
    cy.get('[data-motion-toggle]').click();
    cy.get('html').should('have.attr', 'data-motion', 'off');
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
