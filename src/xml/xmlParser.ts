import { DOMParser } from '@xmldom/xmldom';
import { MissingArgumentError } from '../errors';
import { XmlNode } from './xmlNode';

/**
 * The namespaces that Word's own files declare. Snippets, such as the
 * `<w:hyperlink>` that a plugin inserts, may use these prefixes without
 * declaring them. xmldom 0.9 refuses a prefix it doesn't know.
 */
const OOXML_NAMESPACES = {
    a: 'http://schemas.openxmlformats.org/drawingml/2006/main',
    a14: 'http://schemas.microsoft.com/office/drawing/2010/main',
    adec: 'http://schemas.microsoft.com/office/drawing/2017/decorative',
    aink: 'http://schemas.microsoft.com/office/drawing/2016/ink',
    am3d: 'http://schemas.microsoft.com/office/drawing/2017/model3d',
    asvg: 'http://schemas.microsoft.com/office/drawing/2016/SVG/main',
    cx: 'http://schemas.microsoft.com/office/drawing/2014/chartex',
    cx1: 'http://schemas.microsoft.com/office/drawing/2015/9/8/chartex',
    cx2: 'http://schemas.microsoft.com/office/drawing/2015/10/21/chartex',
    cx3: 'http://schemas.microsoft.com/office/drawing/2016/5/9/chartex',
    cx4: 'http://schemas.microsoft.com/office/drawing/2016/5/10/chartex',
    cx5: 'http://schemas.microsoft.com/office/drawing/2016/5/11/chartex',
    cx6: 'http://schemas.microsoft.com/office/drawing/2016/5/12/chartex',
    cx7: 'http://schemas.microsoft.com/office/drawing/2016/5/13/chartex',
    cx8: 'http://schemas.microsoft.com/office/drawing/2016/5/14/chartex',
    int2: 'http://schemas.microsoft.com/office/intelligence/2020/intelligence',
    m: 'http://schemas.openxmlformats.org/officeDocument/2006/math',
    mc: 'http://schemas.openxmlformats.org/markup-compatibility/2006',
    o: 'urn:schemas-microsoft-com:office:office',
    oel: 'http://schemas.microsoft.com/office/2019/extlst',
    pic: 'http://schemas.openxmlformats.org/drawingml/2006/picture',
    r: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
    sl: 'http://schemas.openxmlformats.org/schemaLibrary/2006/main',
    v: 'urn:schemas-microsoft-com:vml',
    w: 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
    w10: 'urn:schemas-microsoft-com:office:word',
    w14: 'http://schemas.microsoft.com/office/word/2010/wordml',
    w15: 'http://schemas.microsoft.com/office/word/2012/wordml',
    w16: 'http://schemas.microsoft.com/office/word/2018/wordml',
    w16cei: 'http://schemas.microsoft.com/office/word/2026/wordml/cei',
    w16cex: 'http://schemas.microsoft.com/office/word/2018/wordml/cex',
    w16cid: 'http://schemas.microsoft.com/office/word/2016/wordml/cid',
    w16du: 'http://schemas.microsoft.com/office/word/2023/wordml/word16du',
    w16sdtdh: 'http://schemas.microsoft.com/office/word/2020/wordml/sdtdatahash',
    w16sdtfl: 'http://schemas.microsoft.com/office/word/2024/wordml/sdtformatlock',
    w16se: 'http://schemas.microsoft.com/office/word/2015/wordml/symex',
    wne: 'http://schemas.microsoft.com/office/word/2006/wordml',
    wp: 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing',
    wp14: 'http://schemas.microsoft.com/office/word/2010/wordprocessingDrawing',
    wpc: 'http://schemas.microsoft.com/office/word/2010/wordprocessingCanvas',
    wpg: 'http://schemas.microsoft.com/office/word/2010/wordprocessingGroup',
    wpi: 'http://schemas.microsoft.com/office/word/2010/wordprocessingInk',
    wps: 'http://schemas.microsoft.com/office/word/2010/wordprocessingShape'
};

/**
 * Turn every line ending into a line feed, the way xmldom 0.8 does. By default
 * 0.9 also replaces the paragraph separator (U+2029), which changes a
 * document's text.
 *
 * @param xml The xml about to be parsed.
 * @returns The xml with line feeds only.
 */
function normalizeLineEndings(xml: string): string {
    return xml
        .replace(/\r[\n\u0085]/g, '\n')
        .replace(/[\r\u0085\u2028]/g, '\n');
}

export class XmlParser {

    private static xmlHeader = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    /**
     * We always use the DOMParser from 'xmldom', even in the browser since it
     * handles xml namespaces more forgivingly (required mainly by the
     * RawXmlPlugin).
     */
    private static readonly parser = new DOMParser({
        xmlns: OOXML_NAMESPACES,
        normalizeLineEndings
    });

    /**
     * Parse a file part or a snippet of one.
     *
     * @param str The xml to parse. It may use Word's usual namespace prefixes
     * without declaring them.
     * @returns The root node, with its descendants.
     * @throws {MissingArgumentError} When `str` is null or undefined.
     * @throws When xmldom finds the xml malformed.
     */
    public parse(str: string): XmlNode {
        const doc = this.domParse(str);
        return XmlNode.fromDomNode(doc.documentElement);
    }

    /**
     * Parse a file part or a snippet of one, evening out the differences
     * between xmldom 0.8 and 0.9.
     *
     * @param str The xml to parse. It may use Word's usual namespace prefixes
     * without declaring them.
     * @returns The DOM document.
     * @throws {MissingArgumentError} When `str` is null or undefined.
     * @throws When xmldom finds the xml malformed.
     */
    public domParse(str: string): Document {
        if (str === null || str === undefined)
            throw new MissingArgumentError(nameof(str));

        // xmldom 0.9 only accepts an xml declaration at the very start.
        const xml = str.replace(/^\s+(?=<\?xml\s)/, '');

        // xmldom 0.9 has its own types for the DOM, 0.8 uses the browser's.
        return XmlParser.parser.parseFromString(xml, 'text/xml') as unknown as Document;
    }

    public serialize(xmlNode: XmlNode): string {
        return XmlParser.xmlHeader + XmlNode.serialize(xmlNode);
    }
}
