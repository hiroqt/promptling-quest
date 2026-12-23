// Address of the online server (see server/README.md). Empty = online battles are switched off.
// PROD is the public address of the Convex deployment, for example 'https://happy-otter-123.convex.cloud'. It is not a secret.
{
const PROD='https://fantastic-warbler-30.ap-southeast-2.convex.cloud';
G.NET_URL=['localhost','127.0.0.1'].includes(location.hostname)?'http://127.0.0.1:3210':PROD;
}
