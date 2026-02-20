/**
 * Translator
 * Simple translation handling. Manages strings mapped by labels
 * for easy translations with variable substitution and sprintf-style formatting.
 */

import { sprintf, vsprintf } from 'sprintf-js';

export default class Translator {
  #textbooklet;
  #locale;
  #variables;
  #variableRegex;

  /**
   * @param {Object} textbooklet - Initial translation booklet
   */
  constructor(textbooklet = null) {
    this.#textbooklet = textbooklet;
    this.#locale = '';
    this.#variables = {};
    this.#variableRegex = /(\{\$[a-zA-Z0-9_-]+\})/g;
  }

  /**
   * Set the translation booklet
   * @param {Object} booklet
   */
  setBooklet(booklet) {
    this.#textbooklet = booklet;
  }

  /**
   * Set the current locale
   * @param {string} locale
   */
  setLocale(locale) {
    this.#locale = locale;
  }

  /**
   * Get the current locale
   * @returns {string}
   */
  getLocale() {
    return this.#locale;
  }

  /**
   * Define a variable that will be replaced with value
   * if it occurs in the text. In text the variable is
   * marked like: {$key}.
   *
   * @param {string} key
   * @param {string} value
   */
  setVariable(key, value) {
    this.#variables[key] = value;
  }

  /**
   * Get the value of a variable
   * @param {string} key
   * @returns {*}
   */
  getVariable(key) {
    return this.#variables[key];
  }

  /**
   * Set a new label in the textbooklet (or override an existing one)
   * @param {string} labelId
   * @param {string} value
   * @param {string} locale
   */
  setLabel(labelId, value, locale) {
    if (!this.#textbooklet) this.#textbooklet = {};
    if (!this.#textbooklet[locale]) this.#textbooklet[locale] = {};
    this.#textbooklet[locale][labelId] = value;
  }

  /**
   * Add/override labels with an object in the form of the textbooklet
   * @param {Object} obj - Object with structure { locale: { labelId: value } }
   */
  mergeLabels(obj) {
    for (const locale of Object.keys(obj)) {
      const labels = obj[locale];
      for (const labelId of Object.keys(labels)) {
        this.setLabel(labelId, labels[labelId], locale);
      }
    }
  }

  /**
   * Create a JS object that contains all labels of the sourceLanguage.
   * If the targetLanguage already exists, only the missing labels are added.
   * @param {string} sourceLanguage
   * @param {string} targetLanguage
   * @returns {Object}
   */
  exportTranslation(sourceLanguage, targetLanguage) {
    const sourceBooklet = this.#textbooklet[sourceLanguage];
    const targetBooklet = this.#textbooklet[targetLanguage];
    const resultingBooklet = {};

    for (const label of Object.keys(sourceBooklet)) {
      if (targetBooklet && targetBooklet[label]) {
        resultingBooklet[label] = targetBooklet[label];
      } else {
        resultingBooklet[label] = `translate to ${targetLanguage}: ${sourceBooklet[label]}`;
      }
    }
    return resultingBooklet;
  }

  /**
   * Replace variables in the input text
   * @param {string} inputTxt
   * @returns {string}
   */
  _replaceVariables(inputTxt) {
    let result = inputTxt;
    const matches = inputTxt.match(this.#variableRegex);

    if (matches) {
      for (const match of matches) {
        const variableKey = match.substring(2, match.length - 1);
        const value = this.getVariable(variableKey);
        if (value !== undefined) {
          result = result.replace(match, value);
        } else {
          console.warn(`variable with key ${variableKey} was not found`);
        }
      }
    }
    return result;
  }

  /**
   * Translate a label to the current locale
   * @param {string} labelId - The label identifier
   * @param {Array|Object} [values] - Optional values for sprintf formatting
   * @returns {string}
   */
  translate(labelId, values) {
    let result = labelId;
    const booklet = this.#locale !== '' ? this.#textbooklet[this.#locale] : this.#textbooklet;

    if (!booklet) {
      console.warn(`Locale ${this.#locale} is not defined in textbooklet`);
      return labelId;
    }

    if (booklet[labelId]) {
      result = booklet[labelId];
      result = this._replaceVariables(result);

      if (Array.isArray(values)) {
        result = vsprintf(result, values);
      } else if (typeof values === 'object') {
        result = sprintf(result, values);
      }
    }

    return result;
  }
}
