// https://enzymejs.github.io/enzyme/docs/installation/#working-with-react-16
const React = require('react')
const testingLibrary = require('@testing-library/react');
const {server} = require('./src/mocks/server')
require('@testing-library/jest-dom/extend-expect');

// Enable API mocking before tests.
beforeAll(() => server.listen())

// Reset any runtime request handlers we may add during the tests.
afterEach(() => server.resetHandlers())

// Disable API mocking after the tests are done.
afterAll(() => server.close())

React.useLayoutEffect = React.useEffect

// Configure react testing library
// https://testing-library.com/docs/dom-testing-library/api-configuration/
testingLibrary.configure({testIdAttribute: 'data-test'})