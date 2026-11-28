import { Card, Title } from '../components/Ui';

export function VesturePage() {
  return (
    <>
      <Title className="text-left text-2xl md:text-3xl">Vēsture</Title>
      <p className="mb-6 text-sm text-(--color-muted)">Vecie turnīri — kad pieliksim arhīvu, tie būs šeit.</p>

      <Card>
        <p className="text-(--color-fg)">Vēl tukšs.</p>
      </Card>
    </>
  );
}