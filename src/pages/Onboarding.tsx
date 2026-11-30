import React from 'react';
import { Signup } from './Signup';

/** Signed in but not onboarded yet (e.g. a new Google account): the same tap-through questions, no account step. */
const Onboarding: React.FC = () => <Signup mode="complete" />;
export default Onboarding;
