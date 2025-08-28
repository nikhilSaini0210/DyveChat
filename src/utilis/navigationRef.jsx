import {createRef} from 'react';

export const navigationRef = createRef();

export const navigateTo = async (path, state = null) => {
    if(navigationRef.current) {
        await navigationRef.current(path, {state});
    }
}

export const goBack = async (backward) => {
    if(navigationRef.current) {
        await navigationRef.current(backward);
    }
}

export const goForward = async (forward) => {
    if(navigationRef.current) {
        await navigationRef.current(forward);
    }
}

