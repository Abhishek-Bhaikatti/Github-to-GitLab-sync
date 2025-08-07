import { gql } from '@apollo/client';

export const GET_LAUNCHES = gql`
  query GetLaunches {
    launchesPast(limit: 20) {
      id
      mission_name
      launch_date_utc
      launch_success
      rocket {
        rocket_name
        rocket_type
        rocket {
          id
          name
          mass {
            kg
          }
          payload_weights {
            kg
          }
        }
      }
    }
  }
`;