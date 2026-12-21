import { DOMParser } from '@xmldom/xmldom';
import { MissingArgumentError } from '../errors';
import { XmlNode } from './xmlNode';

/**
 * The namespaces that Word's own files declare. Plugins insert snippets, such
 * as `<w:hyperlink>`, that use these prefixes without declaring them, and
 * xmldom 0.9 refuses a prefix it doesn't know.
 */
const OOXML_NAMESPACES = {
    a: 'http://schemas.openxmlformats.org/drawingml/2006/main',
    m: 'http://schemas.openxmlformats.org/officeDocument/2006/math',
    mc: 'http://schemas.openxmlformats.org/markup-compatibility/2006',
    o: 'urn:schemas-microsoft-com:office:office',
    pic: 'http://schemas.openxmlformats.org/drawingml/2006/picture',
    r: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
    v: 'urn:schemas-microsoft-com:vml',
    w: 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
    w14: 'http://schemas.microsoft.com/office/word/2010/wordml',
    w15: 'http://schemas.microsoft.com/office/word/2012/wordml',
    wp: 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing',
    wp14: 'http://schemas.microsoft.com/office/word/2010/wordprocessingDrawing',
    wps: 'http://schemas.microsoft.com/office/word/2010/wordprocessingShape'
};

export class XmlParser {

    private static xmlHeader = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    /**
     * We always use the DOMParser from 'xmldom', even in the browser since it
     * handles xml namespaces more forgivingly (required mainly by the
     * RawXmlPlugin).
     */
    private static readonly parser = new DOMParser();
    private static readonly snippetParser = new DOMParser({ xmlns: OOXML_NAMESPACES });

    /**
     * Parse a file part or a snippet of one. A snippet may use Word's usual
     * namespace prefixes without declaring them.
     *
     * @param str The xml to parse.
     * @returns The root node, with its descendants.
     * @throws {MissingArgumentError} When `str` is null or undefined.
     * @throws When xmldom finds the xml malformed.
     */
    public parse(str: string): XmlNode {
        const doc = this.parseWith(XmlParser.snippetParser, str);
        return XmlNode.fromDomNode(doc.documentElement);
    }

    /**
     * Parse a complete file part. It has to declare the prefixes it uses.
     *
     * @param str The xml to parse.
     * @returns The DOM document.
     * @throws {MissingArgumentError} When `str` is null or undefined.
     * @throws When xmldom finds the xml malformed.
     */
    public domParse(str: string): Document {
        return this.parseWith(XmlParser.parser, str);
    }

    public serialize(xmlNode: XmlNode): string {
        return XmlParser.xmlHeader + XmlNode.serialize(xmlNode);
    }

    /**
     * Parse xml, evening out the differences between xmldom 0.8 and 0.9.
     *
     * @param parser The xmldom parser to use.
     * @param str The xml to parse.
     * @returns The DOM document.
     * @throws {MissingArgumentError} When `str` is null or undefined.
     * @throws When xmldom finds the xml malformed.
     */
    private parseWith(parser: DOMParser, str: string): Document {
        if (str === null || str === undefined)
            throw new MissingArgumentError(nameof(str));

        // xmldom 0.9 only accepts an xml declaration at the very start.
        const xml = str.replace(/^\s+(?=<\?xml\s)/, '');

        // xmldom 0.9 has its own types for the DOM, 0.8 uses the browser's.
        return parser.parseFromString(xml, 'text/xml') as unknown as Document;
    }
}
