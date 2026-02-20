# Translator

A lightweight translation library for JavaScript. Manages strings mapped by labels for easy translations with support for variable substitution and sprintf-style formatting.

## Installation

```bash
npm install translator
```

## Usage

### Basic Translation

```javascript
import Translator from 'translator';

const booklet = {
  de: {
    greeting: 'Hallo Welt',
    farewell: 'Auf Wiedersehen',
  },
  en: {
    greeting: 'Hello World',
    farewell: 'Goodbye',
  },
};

const translator = new Translator(booklet);
translator.setLocale('de');

console.log(translator.translate('greeting')); // "Hallo Welt"

translator.setLocale('en');
console.log(translator.translate('greeting')); // "Hello World"
```

### Variable Substitution

Variables in texts are marked with `{$variableName}` and can be set dynamically:

```javascript
const booklet = {
  en: {
    welcome: 'Welcome, {$username}! You have {$count} messages.',
  },
};

const translator = new Translator(booklet);
translator.setLocale('en');
translator.setVariable('username', 'John');
translator.setVariable('count', '5');

console.log(translator.translate('welcome'));
// "Welcome, John! You have 5 messages."
```

### sprintf-Style Formatting

The library supports [sprintf-js](https://github.com/alexei/sprintf.js) formatting:

**With arrays (vsprintf):**

```javascript
const booklet = {
  en: {
    info: 'The %s jumped over the %s',
  },
};

translator.translate('info', ['fox', 'fence']);
// "The fox jumped over the fence"
```

**With objects (sprintf):**

```javascript
const booklet = {
  en: {
    stats: '%(name)s scored %(points)d points',
  },
};

translator.translate('stats', { name: 'Alice', points: 42 });
// "Alice scored 42 points"
```

## API

### `new Translator(booklet?)`

Creates a new Translator instance with an optional initial booklet.

### `setBooklet(booklet)`

Sets the translation booklet.

### `setLocale(locale)`

Sets the current locale (e.g., `'en'`, `'de'`).

### `getLocale()`

Returns the current locale.

### `translate(labelId, values?)`

Translates a label. Returns the label ID if not found. Optionally accepts an array or object for sprintf formatting.

### `setVariable(key, value)`

Sets a variable for substitution in translations.

### `getVariable(key)`

Gets a variable value.

### `setLabel(labelId, value, locale)`

Dynamically adds or updates a label in the booklet.

### `mergeLabels(obj)`

Merges labels from an object into the existing booklet:

```javascript
translator.mergeLabels({
  en: { newLabel: 'New Value' },
  de: { newLabel: 'Neuer Wert' },
});
```

### `exportTranslation(sourceLanguage, targetLanguage)`

Creates a translation template. Copies existing translations and marks missing ones:

```javascript
const template = translator.exportTranslation('en', 'fr');
// { greeting: "translate to fr: Hello World", ... }
```

## Booklet Format

```javascript
const booklet = {
  locale1: {
    labelId1: 'Translation text',
    labelId2: 'Text with {$variable}',
  },
  locale2: {
    labelId1: 'Translated text',
    labelId2: 'Text mit {$variable}',
  },
};
```

## License

MIT
