// Copyright (c) Cratis. All rights reserved.
// Licensed under the MIT license. See LICENSE file in the project root for full license information.

import { CommandStepper, StepperPanel } from '@cratis/components/CommandDialog';
import { InputTextField, TextAreaField } from '@cratis/components/CommandForm/fields';
import { Guid } from '@cratis/fundamentals';
import { useState } from 'react';
import { CaptureIdea } from './CaptureIdea';

const newDraft = () => ({ id: Guid.create(), title: '', summary: '' });

export const CaptureIdeaStepper = () => {
    const [draft, setDraft] = useState(newDraft);
    const [failure, setFailure] = useState<string>();

    return (
        <section className="board-surface capture-idea-stepper" aria-labelledby="capture-idea-stepper-title">
            <h2 id="capture-idea-stepper-title">Capture an idea in two steps</h2>
            <CommandStepper<CaptureIdea>
                key={draft.id.toString()}
                command={CaptureIdea}
                initialValues={draft}
                validateOnInit
                validateOn="change"
                previousLabel="Back"
                okLabel="Add to board"
                onChangeStep={() => setFailure(undefined)}
                onFailed={result => setFailure(result.isValid
                    ? 'The idea could not be added. Try again.'
                    : 'Arc rejected the idea. Review the marked fields and try again.')}
                onSuccess={() => {
                    setFailure(undefined);
                    setDraft(newDraft());
                }}>
                <StepperPanel header="Title">
                    <InputTextField<CaptureIdea> value={command => command.title} title="Title" />
                </StepperPanel>
                <StepperPanel header="Why it matters">
                    <TextAreaField<CaptureIdea> value={command => command.summary} title="Why it matters" rows={5} />
                </StepperPanel>
            </CommandStepper>
            {failure && <p role="alert" aria-label="Capture feedback">{failure}</p>}
        </section>
    );
};
