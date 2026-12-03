import { Grid, Paragraph } from "@amsterdam/design-system-react"
import { DefaultLayout } from "@/components/DefaultLayout/DefaultLayout"
import { PageHeading } from "@/components/PageHeading/PageHeading"

const HomePage: React.FC = () => (
  <DefaultLayout>
    <PageHeading title="Gevelsanering" />
    <Grid.Cell span="all">
      <Paragraph>Welkom bij Gevelsanering.</Paragraph>
    </Grid.Cell>
  </DefaultLayout>
)

export default HomePage
