import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CrDetailComponent } from './cr-detail.component';
import { SessionService } from '../../session/session.service';
import { users } from '../../api/fixtures';
import { ReqUser } from '../../models/cr.models';
import { CrApiService } from '../../api/cr-api.service';
const flush = () => new Promise((r) => setTimeout(r, 0));

async function render(user: ReqUser, id: string): Promise<ComponentFixture<CrDetailComponent>> {
	TestBed.configureTestingModule({
		imports: [CrDetailComponent],
		providers: [{ provide: SessionService, useValue: { user } }],
	});
	await TestBed.compileComponents();
	const fixture = TestBed.createComponent(CrDetailComponent);
	fixture.componentInstance.id = id;
	fixture.detectChanges(); // ngOnInit -> load()
	await flush(); // let the mock API resolve
	fixture.detectChanges(); // render the loaded state
	return fixture;
}

describe('CrDetailComponent', () => {
	it('loads and renders the change request title', async () => {
		const fixture = await render(users.approver, 'CR-1');
		expect(fixture.nativeElement.querySelector('.cr-detail__header h2').textContent).toContain('Add 1 unit of SKU-A');
	});

	it('disables Approve for a read-only viewer on a pending CR', async () => {
		const fixture = await render(users.viewer, 'CR-1'); // viewer: cr_r_o only; CR-1 is PENDING_APPROVAL
		const approveBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.cr-actions__approve');
		expect(approveBtn.disabled).toBe(true);
	});

	it('shows the timeline oldest first', async () => {
		const fixture = await render(users.approver, 'CR-1');

		const actions = Array.from(fixture.nativeElement.querySelectorAll('.cr-timeline__action') as NodeListOf<HTMLElement>).map((span) =>
			span.textContent?.trim(),
		);

		expect(actions).toEqual(['CREATE', 'SUBMIT', 'SEND_FOR_APPROVAL']);
	});

	it('shows formatted totals, the delta, and a labelled diff row per SKU', async () => {
		const fixture = await render(users.approver, 'CR-1');
		const el: HTMLElement = fixture.nativeElement;

		expect(el.querySelector('.cr-detail__totals')?.textContent).toContain('USD 8,000.00');
		expect(el.querySelector('.cr-detail__delta')?.textContent).toContain('USD 500.00');

		const rows = el.querySelectorAll('.cr-diff__row') as NodeListOf<HTMLElement>;
		expect(rows.length).toBe(2);
		expect(rows[0].textContent).toContain('SKU-A');
		expect(rows[0].dataset['kind']).toBe('changed');
		expect(rows[1].textContent).toContain('SKU-B');
		expect(rows[1].dataset['kind']).toBe('unchanged');
	});

	it('lets an approver act on a pending CR', async () => {
		const fixture = await render(users.approver, 'CR-1');
		const el: HTMLElement = fixture.nativeElement;

		expect((el.querySelector('.cr-actions__approve') as HTMLButtonElement).disabled).toBe(false);
		expect(el.querySelector('.cr-actions__reject')).not.toBeNull();
		expect(el.querySelector('.cr-actions__readonly')).toBeNull();
	});

	it('blocks an approver on a CR that is not pending (status gate)', async () => {
		const fixture = await render(users.approver, 'CR-2');
		const el: HTMLElement = fixture.nativeElement;

		expect((el.querySelector('.cr-actions__approve') as HTMLButtonElement).disabled).toBe(true);
		expect(el.querySelector('.cr-actions__reject')).toBeNull();
	});

	it('gives a read-only viewer no reject form and a read-only message (policy gate)', async () => {
		const fixture = await render(users.viewer, 'CR-1');
		const el: HTMLElement = fixture.nativeElement;

		expect(el.querySelector('.cr-actions__reject')).toBeNull();
		expect(el.querySelector('.cr-actions__readonly')).not.toBeNull();
	});

	it('approves a pending CR and shows the new status', async () => {
		const fixture = await render(users.approver, 'CR-1');
		const el: HTMLElement = fixture.nativeElement;

		(el.querySelector('.cr-actions__approve') as HTMLButtonElement).click();
		await flush();
		fixture.detectChanges();

		expect(el.querySelector('.cr-detail__header .cr-status')?.textContent).toContain('APPROVED');
		expect((el.querySelector('.cr-actions__approve') as HTMLButtonElement).disabled).toBe(true);

		const actions = Array.from(el.querySelectorAll('.cr-timeline__action') as NodeListOf<HTMLElement>).map((s) => s.textContent?.trim());
		expect(actions).toContain('APPROVE');
		expect(el.querySelector('.cr-actions__error')).toBeNull();
	});

	it('shows the error, keeps the CR pending, and re-enables approve when approve fails', async () => {
		const fixture = await render(users.approver, 'CR-1');
		const el: HTMLElement = fixture.nativeElement;
		TestBed.inject(CrApiService).failNext = true;

		(el.querySelector('.cr-actions__approve') as HTMLButtonElement).click();
		await flush();
		fixture.detectChanges();

		expect(el.querySelector('.cr-actions__error')?.textContent).toContain('Network error');
		expect(el.querySelector('.cr-detail__header .cr-status')?.textContent).toContain('PENDING_APPROVAL');
		expect(el.querySelectorAll('.cr-timeline__action').length).toBe(3);
		expect((el.querySelector('.cr-actions__approve') as HTMLButtonElement).disabled).toBe(false);
	});

	it('sends only one approve requiest when approve is clicked twice quickly', async () => {
		const fixture = await render(users.approver, 'CR-1');
		const el: HTMLElement = fixture.nativeElement;
		const spy = jest.spyOn(TestBed.inject(CrApiService), 'approve');

		const btn = el.querySelector('.cr-actions__approve') as HTMLButtonElement;
		btn.click();
		btn.click();

		expect(spy).toHaveBeenCalledTimes(1);

		await flush();
		fixture.detectChanges();
		expect(el.querySelector('.cr-detail__header .cr-status')?.textContent).toContain('APPROVED');
	});

	it('keeps Reject disabled until a non blank reason is typed', async () => {
		const fixture = await render(users.approver, 'CR-1');
		const el: HTMLElement = fixture.nativeElement;
		const textarea = el.querySelector('.cr-actions__reason') as HTMLTextAreaElement;
		const rejectBtn = () => el.querySelector('.cr-actions__reject-btn') as HTMLButtonElement;

		expect(rejectBtn().disabled).toBe(true);

		textarea.value = '     ';
		textarea.dispatchEvent(new Event('input'));
		fixture.detectChanges();
		expect(rejectBtn().disabled).toBe(true);

		textarea.value = 'Price is too high';
		textarea.dispatchEvent(new Event('input'));
		fixture.detectChanges();
		expect(rejectBtn().disabled).toBe(false);
	});
});
