import { ReactNode } from "react";
import { Container, Box } from "@mui/material"
import { styled } from '@mui/material/styles';

// padding: 96px 0px 36px
const PageTitle = styled(Box)(
  ({ theme }) => `
  padding: ${theme.spacing(4, 0)}
  `
)

interface PageTitleProps {
  children?: ReactNode
}

const PageTitleWrapper: React.FC<PageTitleProps> = ({ children }) => {
  return (
    <>
      <PageTitle>
        <Container maxWidth="lg">{children}</Container>
      </PageTitle>
    </>
  )
}

export default PageTitleWrapper