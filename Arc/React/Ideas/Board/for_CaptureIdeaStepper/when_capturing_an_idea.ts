// @vitest-environment jsdom
// Copyright (c) Cratis. All rights reserved.
// Licensed under the MIT license. See LICENSE file in the project root for full license information.

import 'chai';
import { CommandResult } from '@cratis/arc/commands';
import { ValidationResult, ValidationResultSeverity } from '@cratis/arc/validation';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, beforeEach, describe, it, vi } from 'vitest';
import { CaptureIdea } from '../CaptureIdea';
import { CaptureIdeaStepper } from '../CaptureIdeaStepper';

const title = 'Shorten setup';
const summary = 'Make the first run obvious.';
const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });
const click = (name: string) => fireEvent.click(button(name));
const enter = (name: string, value: string) => fireEvent.change(screen.getByRole('textbox', { name }), { target: { value } });
const continueToSummary = async () => {
    await waitFor(() => button('Next').disabled.should.be.false);
    click('Next');
};
const fillBothSteps = async () => {
    enter('Title', title);
    await continueToSummary();
    await screen.findByRole('textbox', { name: 'Why it matters' });
    enter('Why it matters', summary);
};

describe('when capturing an idea in two steps', () => {
    beforeEach(() => {
        render(createElement(CaptureIdeaStepper));
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it('should block Next while Title is blank', async () => {
        await waitFor(() => button('Next').disabled.should.be.true);
    });

    it('should retain both values when returning to Title and continuing again', async () => {
        await fillBothSteps();
        click('Back');
        const retainedTitle = screen.getByRole<HTMLInputElement>('textbox', { name: 'Title' }).value;
        await continueToSummary();
        const retainedSummary = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Why it matters' }).value;

        [retainedTitle, retainedSummary].should.deep.equal([title, summary]);
    });

    it('should execute only once, with both values, on final submission', async () => {
        const submittedIdeas: { title: string; summary: string }[] = [];
        vi.spyOn(CaptureIdea.prototype, 'execute').mockImplementation(async function (this: CaptureIdea) {
            submittedIdeas.push({ title: this.title, summary: this.summary });
            return CommandResult.empty;
        });

        await fillBothSteps();
        submittedIdeas.should.have.lengthOf(0);
        await waitFor(() => button('Add to board').disabled.should.be.false);
        click('Add to board');
        await screen.findByRole('textbox', { name: 'Title' });

        submittedIdeas.should.deep.equal([{ title, summary }]);
    });

    it('should surface a server rejection without discarding the draft', async () => {
        const rejection = 'The server rejected this summary.';
        vi.spyOn(CaptureIdea.prototype, 'execute').mockResolvedValue(CommandResult.validationFailed([
            new ValidationResult(ValidationResultSeverity.Error, rejection, ['summary'], undefined),
        ]));

        await fillBothSteps();
        await waitFor(() => button('Add to board').disabled.should.be.false);
        click('Add to board');

        await screen.findByRole('alert', { name: 'Capture feedback' });
        const rejectedField = await screen.findByRole<HTMLTextAreaElement>('textbox', {
            name: 'Why it matters',
            description: rejection,
        });
        rejectedField.value.should.equal(summary);
    });
});
