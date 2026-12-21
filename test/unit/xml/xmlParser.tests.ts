import { XmlParser } from 'src/xml';

describe(nameof(XmlParser), () => {

    const parser = new XmlParser();

    describe(nameof(parser.parse), () => {

        it('accepts a snippet that does not declare its Word prefixes', () => {
            const node = parser.parse('<w:hyperlink r:id="rId1"><w:r/></w:hyperlink>');
            expect(node.nodeName).toEqual('w:hyperlink');
            expect(node.childNodes[0].nodeName).toEqual('w:r');
        });

        it.each(['w10', 'w16cid', 'w16se', 'wpg', 'mc'])('knows the Word prefix %s', prefix => {
            const node = parser.parse(`<w:p ${prefix}:test="1"/>`);
            expect(node.nodeName).toEqual('w:p');
        });

        it('does not add namespace attributes to a snippet', () => {
            const node = parser.parse('<w:r r:id="rId1"/>');
            expect(parser.serialize(node)).toMatch(/<w:r r:id="rId1"\/>$/);
        });

        it('accepts white space before the xml declaration', () => {
            const node = parser.parse('\n  <?xml version="1.0"?><root/>');
            expect(node.nodeName).toEqual('root');
        });
    });

    describe(nameof(parser.domParse), () => {

        it('reads back whatever parse accepts', () => {
            const xml = parser.serialize(parser.parse('<w:p w16cid:durableId="1"><w:t>hi</w:t></w:p>'));
            expect(parser.domParse(xml).documentElement.textContent).toEqual('hi');
        });

        it('keeps a paragraph separator and normalizes the line endings', () => {
            const doc = parser.domParse('<a>1\u20292\r\n3\r4\u20285</a>');
            expect(doc.documentElement.textContent).toEqual('1\u20292\n3\n4\n5');
        });

        it('returns the namespace that a part declares', () => {
            const doc = parser.domParse('<w:document xmlns:w="urn:test"/>');
            expect(doc.documentElement.namespaceURI).toEqual('urn:test');
        });
    });
});
