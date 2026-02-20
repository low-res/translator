import { describe, it, expect, beforeEach, vi } from 'vitest';
import Translator from '../src/translator.js';

describe('Translator', () => {
  let translator;
  let booklet;

  beforeEach(() => {
    booklet = {
      de: {
        label1: 'Text für Label1',
        label2: 'Text for {$someVariable}',
        vprintf: 'This is a text with %s of %s coming from an array',
        sprintf: 'This is a text with %(type)s of %(source)s coming from an object',
      },
      en: {
        label1: 'Text for label1',
        label2: 'Text for {$someVariable}',
      },
    };
    translator = new Translator();
    translator.setBooklet(booklet);
    translator.setLocale('de');
  });

  it('should translate a given label', () => {
    expect(translator.translate('label1')).toBe('Text für Label1');
  });

  it('should return the label name if the label is not defined', () => {
    expect(translator.translate('unknownlabel')).toBe('unknownlabel');
  });

  it('should handle different locales', () => {
    translator.setLocale('en');
    expect(translator.translate('label1')).toBe('Text for label1');
  });

  it('should set and get Variables', () => {
    translator.setVariable('someVariable', 'Variable Value');
    expect(translator.getVariable('someVariable')).toBe('Variable Value');
  });

  it('should find variables inside texts', () => {
    const input =
      'This is a {$var3} with some {$var2} and another {$var1} in this {$var3}. Another {$var4} was not found.';
    translator.setVariable('var3', 'Text');
    translator.setVariable('var2', 'Variables');
    translator.setVariable('var1', 'One');

    const result = translator._replaceVariables(input);

    expect(result).toBe(
      'This is a Text with some Variables and another One in this Text. Another {$var4} was not found.'
    );
  });

  it('should insert the variable values on translate', () => {
    translator.setVariable('someVariable', 'Variable Value');
    expect(translator.translate('label2')).toBe('Text for Variable Value');
  });

  it('should be possible to make sprintf-like string formatting with an array of values', () => {
    const result = translator.translate('vprintf', ['an array', 'values']);
    expect(result).toBe('This is a text with an array of values coming from an array');
  });

  it('should be possible to have string formatting with a given object', () => {
    const result = translator.translate('sprintf', { type: 'variables', source: 'an object' });
    expect(result).toBe('This is a text with variables of an object coming from an object');
  });

  describe('exportTranslation', () => {
    it('should create an object with all translated labels', () => {
      const translation = translator.exportTranslation('de', 'en');

      expect(translation.label1).toBeDefined();
      expect(translation.label2).toBeDefined();
      expect(translation.vprintf).toBeDefined();
      expect(translation.sprintf).toBeDefined();

      expect(translation.label1).toBe(booklet.en.label1);
      expect(translation.vprintf).toBe(`translate to en: ${booklet.de.vprintf}`);
    });
  });

  describe('setLabel', () => {
    it('should add a new label dynamically', () => {
      translator.setLabel('newLabel', 'New Value', 'de');
      expect(translator.translate('newLabel')).toBe('New Value');
    });

    it('should work with empty booklet', () => {
      const emptyTranslator = new Translator();
      emptyTranslator.setLabel('test', 'Test Value', 'en');
      emptyTranslator.setLocale('en');
      expect(emptyTranslator.translate('test')).toBe('Test Value');
    });
  });

  describe('mergeLabels', () => {
    it('should merge labels from an object', () => {
      translator.mergeLabels({
        de: { merged1: 'Merged DE' },
        en: { merged1: 'Merged EN' },
      });

      expect(translator.translate('merged1')).toBe('Merged DE');
      translator.setLocale('en');
      expect(translator.translate('merged1')).toBe('Merged EN');
    });
  });

  describe('getLocale', () => {
    it('should return the current locale', () => {
      expect(translator.getLocale()).toBe('de');
      translator.setLocale('en');
      expect(translator.getLocale()).toBe('en');
    });
  });
});
