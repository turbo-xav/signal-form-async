import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should display the form and synchronize its fields with the model', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const name = compiled.querySelector('input:not([type="email"])') as HTMLInputElement;
    const email = compiled.querySelector('input[type="email"]') as HTMLInputElement;

    name.value = 'Alice';
    name.dispatchEvent(new Event('input'));
    email.value = 'alice@example.com';
    email.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(fixture.componentInstance.model()).toEqual({
      name: 'Alice',
      email: 'alice@example.com',
      level: null,
    });
    expect(compiled.querySelector('mat-select')).toBeTruthy();
    expect(compiled.querySelector('button[type="submit"]')?.textContent).toContain('Valider');

    (compiled.querySelector('mat-select') as HTMLElement).click();
    await fixture.whenStable();
    const options = document.querySelectorAll('mat-option');
    expect(options.length).toBe(3);
    (options[1] as HTMLElement).click();
    await fixture.whenStable();
    expect(fixture.componentInstance.model().level).toBe(2);
  });
});
