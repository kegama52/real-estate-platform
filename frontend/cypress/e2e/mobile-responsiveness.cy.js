describe('Mobile Responsiveness', () => {
  it('should display featured property cards correctly on mobile', () => {
    cy.viewport('iphone-6');
    cy.visit('/');
    cy.get('article').first().should('be.visible');
    cy.get('button[aria-label="Toggle navigation menu"]').click();
    cy.contains('Home').should('be.visible');
    cy.contains('About').should('be.visible');
  });
});
